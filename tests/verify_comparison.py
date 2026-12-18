"""Offline, exact-price checks of common and individual comparison windows.

Run without arguments for generated dates. An optional local market file is
read into memory. Only comparison results cross back from Node, and only
aggregate test counts are printed.
"""
import argparse
import json
import subprocess
from calendar import monthrange
from collections import Counter
from datetime import date, timedelta
from decimal import Decimal as D, localcontext
from fractions import Fraction as F
from itertools import accumulate
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NODE = """
import {readFileSync} from 'node:fs'
import {parseMarket} from './src/market.ts'
import {compareAssets} from './src/comparison.ts'
const {market, cases} = JSON.parse(readFileSync(0, 'utf8'))
parseMarket(market)
for (const [ids, mode, asOf, years] of cases) {
  const {rows, paths} = compareAssets(market, ids, mode, asOf, years)
  console.log(JSON.stringify({rows, paths}))
}
"""


def fixture():
    start, end = date(1992, 1, 2), date(2025, 8, 29)
    days = [start + timedelta(days=n) for n in range((end - start).days + 1)]
    sessions = [d.isoformat() for d in days if d.weekday() < 5]

    def series(first, last, splits, overrides):
        prices = {}
        shares = D(1)
        for i, day in enumerate(d for d in sessions if first <= d <= last):
            shares *= D(splits.get(day, "1"))
            base = overrides.get(day, 210 + (i * 17) % 97 + i // 200)
            prices[day] = format(D(3 * base) / shares, "f")
        # Misleading adjusted prices and large dividends would alter total returns.
        adjusted = {d: str(20 + i % 29) for i, d in enumerate(prices)}
        dividends = [dict(date="2024-01-05", payDate="2024-01-09", perShare="30")]
        return dict(prices=dict(reversed(list(prices.items()))), adjusted=adjusted,
                    splits=splits, dividends=dividends)

    instruments = {
        # 30-year cap, split at a window boundary, and a later reverse split.
        # The high exactly 364 days before 2024-02-29 is outside its 52-week window.
        "LONG": series("1992-01-02", "2025-08-29",
                       {"1995-08-29": "2", "2023-06-13": "3", "2024-07-01": "0.5"},
                       {"1992-01-03": 9000, "2023-03-02": 1500, "2023-03-03": 950}),
        # Peak ties resolve to the later day. The post-cutoff split and spike
        # are visible to Node, including when a common window ends earlier.
        "MID": series("2022-10-05", "2025-07-30",
                      {"2024-01-04": "0.5", "2024-06-03": "2"},
                      {"2024-01-03": 800, "2024-01-25": 800, "2024-06-03": 5000}),
        # Exactly 364 days to leap day. CAGR is unavailable until 2024-03-01.
        "SHORT": series("2023-03-02", "2024-05-31", {}, {}),
    }
    return dict(version=1, source="Comparison fixture", asOf=end.isoformat(), sessions=sessions,
                instruments=instruments, fx={d: str(900 + i % 450) for i, d in enumerate(sessions)})


def cases_for(market, local):
    names = list(market["instruments"])
    periods = [(market["asOf"], n) for n in (1, 3, 5, 10, 30)]
    if local:
        periods += [("2022-06-15", 10), ("2024-10-10", 5)]
    else:
        periods += [("2024-02-29", 1), ("2024-03-01", 5), ("2024-03-03", 3)]
    return [(names[i:i+3], mode, cutoff, years)
            for i in range(0, len(names), 3) for cutoff, years in periods
            for mode in ("common", "individual")]


def expected(series, ticker, eligible, years):
    # Leap-day anniversaries are clamped before selecting the next actual session.
    end = date.fromisoformat(max(eligible))
    year = end.year - years
    begin = date(year, end.month, min(end.day, monthrange(year, end.month)[1]))
    lower = begin.isoformat()
    days = sorted(d for d in eligible if d >= lower)
    # Starting at the last close, undo corporate actions strictly later than
    # each date. A split on the opening session cannot change the result.
    later_splits = F(1)
    values = []
    for d in reversed(days):
        values.append(F(series["prices"][d]) / later_splits)
        later_splits *= F(series["splits"].get(d, "1"))
    values.reverse()

    # Worst ratio over every possible purchase and subsequent sale: work
    # backwards from each possible future low, independently of peak tracking.
    future_lows = accumulate(reversed(values), min)
    mdd = min(low / cost for low, cost in zip(future_lows, reversed(values))) - 1
    elapsed = (end - date.fromisoformat(days[0])).days
    growth = values[-1] / values[0]
    annual = None
    if elapsed >= 365:
        ratio = D(growth.numerator) / growth.denominator
        annual = ratio ** (D(365) / elapsed) - 1

    def peak_since(lower_bound):
        level, d = max((v, d) for v, d in zip(values, days) if d >= lower_bound)
        return d, (end - date.fromisoformat(d)).days, values[-1] / level - 1

    peak, age, drop = peak_since(days[0])
    _, week_age, week_drop = peak_since((end - timedelta(days=363)).isoformat())
    row = dict(id=ticker, first=days[0], last=days[-1], count=len(days),
                startPrice=values[0], endPrice=values[-1], priceReturn=growth-1,
                cagr=annual, maxDrawdown=mdd, drawdown=drop, peakDate=peak,
                peakDays=age, weekDrawdown=week_drop, weekDays=week_age)
    return row, days, values


def verify(market, case, results, checks):
    rows, paths = results["rows"], results["paths"]
    ids, mode, cutoff, years = case
    assets = market["instruments"]
    eligible = {s: {d for d in assets[s]["prices"] if d <= cutoff} for s in ids}
    common = set.intersection(*eligible.values())
    if len(rows) != len(ids) or {r["id"] for r in rows} != set(ids):
        raise AssertionError(f"{case} missing or duplicate symbols")
    for row in rows:
        ticker = row["id"]
        dates = common if mode == "common" else eligible[ticker]
        result, days, values = expected(assets[ticker], ticker, dates, years)
        points = paths[ticker]
        if len(points) != len(days):
            raise AssertionError(f"{case} {ticker} chart length")
        for point, day, value in zip(points, days, values):
            index = 100 * value / values[0]
            target = D(index.numerator) / index.denominator
            if point["date"] != day or abs(D(point["value"]) - target) > D("5e-15") * target:
                raise AssertionError(f"{case} {ticker} chart mismatch on {day}")
        for field, target in result.items():
            actual = row[field]
            if isinstance(target, F):
                target = D(target.numerator) / target.denominator
            if isinstance(target, D):
                ok = actual is not None and abs(D(actual) - target) <= D("5e-15") * max(1, abs(target))
            else:
                ok = actual == target
            if not ok:
                raise AssertionError(f"{case} {ticker}.{field}: expected {target}, got {actual}")
        checks.update(rows=1, dates=result["count"], short=result["cagr"] is None,
                      earlier=result["last"] < max(assets[ticker]["prices"]),
                      before_split=any(d > result["last"] for d in assets[ticker]["splits"]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("local", nargs="?", type=Path)
    local = parser.parse_args().local
    market = json.loads(local.read_text(encoding="utf-8")) if local else fixture()
    cases = cases_for(market, local)
    output = subprocess.check_output(
        ["node", "--experimental-strip-types", "--input-type=module", "-e", NODE],
        cwd=ROOT, text=True, input=json.dumps(dict(market=market, cases=cases)))
    lines = output.splitlines()
    if len(lines) != len(cases):
        raise AssertionError("Missing comparison results")
    checks = Counter()
    with localcontext() as context:
        context.prec = 64
        for case, line in zip(cases, lines):
            verify(market, case, json.loads(line, parse_float=D), checks)
    if not checks["before_split"] or (not local and not checks["short"]):
        raise AssertionError("Insufficient split or short-history coverage")
    print(f"{len(market['instruments'])} {'local' if local else 'synthetic'} instruments, "
          f"{len(cases)} comparisons, {checks['rows']} result rows and {checks['dates']} chart points "
          f"({checks['short']} short histories, {checks['earlier']} earlier cutoffs, "
          f"{checks['before_split']} before splits)")


if __name__ == "__main__":
    main()
