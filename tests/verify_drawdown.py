"""Independent drawdown checks. Offline generated data or a local market file.

Python compares dates and thresholds using exact fractions and prefix-record
intervals. Node receives no expected results. Only aggregate counts are logged.
"""
import argparse
import json
import subprocess
from bisect import bisect_left
from calendar import monthrange
from collections import Counter
from datetime import date, timedelta
from decimal import Decimal as D, localcontext
from fractions import Fraction as F
from itertools import accumulate
from pathlib import Path
from random import Random
from statistics import median

ROOT = Path(__file__).resolve().parents[1]
THRESHOLDS = [None, 0, 0.05, 0.10, 0.20, 0.30, 0.50]
AS_OF_THRESHOLDS = [None, 0.05, 0.10]
HORIZONS = (6, 12, 36)
NODE = """
import {readFileSync} from 'node:fs'
import {analyzeDrawdown, analyzeMarketDrawdown} from './src/drawdown.ts'
const {market, cases} = JSON.parse(readFileSync(0, 'utf8'))
for (const [id, asOf, threshold] of cases) {
  const arg = threshold === null ? [] : [threshold]
  const {points, ...result} = asOf === null
    ? analyzeDrawdown(market.instruments[id], ...arg)
    : analyzeMarketDrawdown(market, id, asOf, ...arg)
  if (asOf && (points.at(-1).date !== asOf || points.some(p => p.date > asOf)))
    throw Error('Invalid chart cutoff')
  console.log(JSON.stringify({id, asOf, threshold, result}))
}
"""


def add_months(day, months):
    year, month = divmod(day.year * 12 + day.month - 1 + months, 12)
    return date(year, month + 1, min(day.day, monthrange(year, month + 1)[1]))


def asset(prices, splits=None):
    # Deliberately uninformative adjusted prices and a large dividend.
    return dict(prices=prices, splits=splits or {}, adjusted=dict.fromkeys(prices, "1"),
                dividends=[dict(date=sorted(prices)[1], perShare="9.75", payDate=None)])


def fixtures():
    result = {
        # Same high and low twice. Reach a threshold on a Friday, then fall
        # again. A split and a reverse split must not manufacture new events.
        "TIES": asset({
            "2019-08-26": "100", "2019-08-27": "100", "2019-08-28": "95",
            "2019-08-30": "90", "2019-09-03": "40", "2019-09-04": "40",
            "2019-09-05": "47", "2019-09-06": "42", "2019-09-09": "50",
            "2020-02-28": "43", "2020-03-02": "90", "2020-08-31": "100",
            "2022-08-30": "80", "2022-11-30": "85", "2023-01-03": "90",
        }, {"2019-09-03": "2", "2020-03-02": "0.5"}),
        # 1994-02-28 is the inclusive 30-year boundary. 2023-03-02 is
        # exactly 364 days before the end and outside the 52-week window.
        "BOUNDARY": asset({
            "1994-02-25": "500", "1994-02-28": "220", "1994-03-01": "198",
            "2023-03-02": "200", "2023-03-03": "170", "2023-05-10": "170",
            "2024-02-28": "140", "2024-02-29": "120",
        }),
        # Leap day + 12 months must clamp to Feb 28. Six months are not 180 days.
        "LEAP": asset({
            "2024-02-28": "150", "2024-02-29": "120", "2024-08-28": "75",
            "2024-08-29": "84", "2025-02-28": "120", "2025-03-03": "160",
        }),
        # The latest observation is a record. The automatic threshold is zero
        # even though a deep historical event exists for manual thresholds.
        "HIGH": asset({"2022-01-03": "10", "2022-01-04": "3", "2023-01-04": "10"}),
        # One day after reaching -10%, one recovery and one right censoring
        # coincide. Survival should be 2/3 at t=1 and zero at t=2.
        "CENSORED": asset({
            "2025-01-06": "100", "2025-01-07": "90", "2025-01-09": "100",
            "2025-01-13": "90", "2025-01-14": "100", "2025-01-15": "90",
            "2025-01-16": "80",
        }),
        # 100 / 3 is a repeating decimal, yet the hit at 30 is exactly -10%.
        "THIRDS": asset({
            "2025-02-03": "100", "2025-02-04": "30", "2025-02-05": "32",
            "2025-02-06": "30", "2025-02-07": "29",
        }, {"2025-02-04": "3"}),
        # A nominal float comparison could mistake a near hit for a real one.
        "PRECISE": asset({
            "2024-04-01": "100", "2024-04-02": "90.000000000000000001",
            "2024-04-03": "90", "2024-04-04": "89.999999999999999999",
            "2024-04-05": "100", "2024-04-08": "90",
        }),
    }
    # Repeated flat peaks and incomplete final episodes over 31 years.
    rng = Random(300364)
    first = date(1993, 1, 31)
    prices, splits = {}, {}
    divisor = 1
    for i in range(31 * 12 + 1):
        day = add_months(first, i)
        while day.weekday() > 4:
            day -= timedelta(days=1)
        key = day.isoformat()
        if i in (97, 186, 240, 331):
            splits[key] = "2"
            divisor *= 2
        baseline = 200 + 2 * (i // 10)
        close = baseline if i % 10 < 2 else baseline - rng.randrange(150)
        prices[key] = str(D(close) / divisor)
    result["LONG"] = asset(dict(reversed(list(prices.items()))), splits)
    return result


def observations(series):
    # Apply only splits strictly after each close, working backwards.
    dates = sorted(map(date.fromisoformat, series["prices"]))
    start = add_months(dates[-1], -360)
    dates = dates[bisect_left(dates, start):]
    future = F(1)
    reversed_prices = []
    for day in reversed(dates):
        key = day.isoformat()
        reversed_prices.append(F(series["prices"][key]) / future)
        future *= F(series["splits"].get(key, "1"))
    return dates, reversed_prices[::-1]


def summary(values):
    valid = [v for v in values if v is not None]
    return dict(n=len(valid), positive=sum(v > 0 for v in valid),
                median=median(valid) if valid else None,
                min=min(valid, default=None), max=max(valid, default=None))


def recovery_median(events):
    """Exact product-limit estimate. Censoring at t leaves an event at risk at t."""
    recoveries = Counter(e["recoveryDays"] for e in events if e["recoveryDays"] is not None)
    survival = F(1)
    for day in sorted(recoveries):
        risk = sum(e["observedDays"] >= day for e in events)
        survival *= 1 - F(recoveries[day], risk)
        if survival <= F(1, 2):
            return day
    return None


def reference(dates, prices, level):
    size = len(dates)
    # Endpoints of record intervals are identified without knowing the lows.
    records = [i for i, record in enumerate(accumulate(prices, max)) if prices[i] == record]
    peak = records[-1]
    week = bisect_left(dates, dates[-1] - timedelta(days=363))
    recent = max(range(week, size), key=lambda i: (prices[i], i))
    drop = prices[-1] / prices[peak] - 1
    target = -drop if level is None else F(str(level))
    events = []
    for high, end in zip(records, records[1:] + [size]):
        if target == 0:
            break
        # First crossing within the interval. Only after fixing that date do
        # we inspect prices for the trough, recovery and forward returns.
        boundary = prices[high] * (1 - target)
        hit = next((i for i in range(high+1, end) if prices[i] <= boundary), None)
        if hit is None:
            continue
        low = min(range(hit, end), key=prices.__getitem__)
        recovered = dates[end] if end < size else None
        returns, observed = [], []
        for months in HORIZONS:
            j = bisect_left(dates, add_months(dates[hit], months))
            observed.append(dates[j].isoformat() if j < size else None)
            returns.append(prices[j] / prices[hit] - 1 if j < size else None)
        events.append(dict(
            peakDate=dates[high].isoformat(), hitDate=dates[hit].isoformat(),
            peakPrice=prices[high], hitPrice=prices[hit], lowPrice=prices[low], returnDates=observed,
            hitDrop=prices[hit] / prices[high] - 1, lowDate=dates[low].isoformat(),
            additional=prices[low] / prices[hit] - 1,
            recoveryDate=recovered.isoformat() if recovered else None,
            recoveryDays=(recovered - dates[hit]).days if recovered else None,
            observedDays=((recovered or dates[-1]) - dates[hit]).days, returns=returns))
    return dict(first=dates[0].isoformat(), last=dates[-1].isoformat(), close=prices[-1],
                peakDate=dates[peak].isoformat(), peakPrice=prices[peak],
                peakDays=(dates[-1] - dates[peak]).days, drawdown=drop,
                weekPeakDate=dates[recent].isoformat(), weekPeakPrice=prices[recent],
                weekDays=(dates[-1] - dates[recent]).days,
                additional=summary(e["additional"] for e in events),
                incomplete=sum(e["recoveryDate"] is None for e in events),
                weekDrawdown=prices[-1] / prices[recent] - 1,
                threshold=target, events=events, recoveryMedian=recovery_median(events),
                stats=[summary(e["returns"][i] for e in events) for i in range(3)])


def check(actual, expected, where):
    if isinstance(expected, dict):
        for field, value in expected.items():
            if field not in actual:
                raise AssertionError(f"{where} missing {field}")
            check(actual[field], value, f"{where}.{field}")
    elif isinstance(expected, list):
        if len(actual) != len(expected):
            raise AssertionError(f"{where} expected {len(expected)} items, got {len(actual)}")
        for i, (got, want) in enumerate(zip(actual, expected)):
            check(got, want, f"{where}[{i}]")
    elif isinstance(expected, F):
        with localcontext() as context:
            context.prec = 64
            want = D(expected.numerator) / expected.denominator
            if actual is None or abs(D(actual) - want) > D("5e-15") * max(1, abs(want)):
                raise AssertionError(f"{where} expected {want}, got {actual}")
    elif actual != expected:
        raise AssertionError(f"{where} expected {expected}, got {actual}")


def replay_market():
    """Dense synthetic weekdays make the historical cutoff audit runnable in CI."""
    start = date(2018, 1, 1)
    last = date(2025, 12, 31)
    split = "2024-06-18"
    prices = {}
    for offset in range((last - start).days + 1):
        day = start + timedelta(days=offset)
        if day.weekday() < 5:
            raw = 200 - (day.timetuple().tm_yday % 100)
            key = day.isoformat()
            prices[key] = str(D(raw) / (2 if key >= split else 1))
    return dict(asOf=last.isoformat(), sessions=list(prices),
                instruments={"REPLAY": asset(prices, {split: "2"})})


def historical_paths(assets):
    """Two observed sessions per instrument, including a pre-split close."""
    paths = {}
    coverage = Counter()
    for ticker, series in assets.items():
        dates = sorted(series["prices"])
        splits = sorted(series["splits"])
        # One common date, then the session just before the latest split.
        # No split history means we can check a second common date instead.
        before_split = dates[bisect_left(dates, splits[-1]) - 1] if splits else "2025-04-03"
        for cutoff in ("2022-06-15", before_split):
            if cutoff not in series["prices"] or cutoff >= dates[-1]:
                raise AssertionError(f"{ticker} missing historical session {cutoff}")
            # Python removes later prices AND later corporate actions before
            # constructing even a single split-adjusted reference observation.
            trimmed = {key: {d: v for d, v in series[key].items() if d <= cutoff}
                       for key in ("prices", "splits")}
            paths[ticker, cutoff] = observations(trimmed)
            coverage["pre_split"] += any(d > cutoff for d in splits)
        # A test-coverage diagnostic only. No future prices go into reference().
        # Count snapshots that cut off a decline before its eventual recovery.
        days, prices = observations(series)
        for cutoff in ("2022-06-15", before_split):
            end = bisect_left(days, date.fromisoformat(cutoff))
            high = max(prices[:end+1])
            coverage["later_recovery"] += prices[end] < high <= max(prices[end+1:])
    if len(paths) != 2 * len(assets) or not all(coverage[k] for k in ("pre_split", "later_recovery")):
        raise AssertionError("Missing pre-split or unresolved drawdown test cases")
    return paths, coverage


def verify(market, paths, thresholds, label):
    cases = [(ticker, cutoff, level) for ticker, cutoff in paths for level in thresholds]
    missing = {(ticker, cutoff, None if t is None else D(str(t))) for ticker, cutoff, t in cases}
    # Always supply the uncut market to TypeScript, including future observations.
    output = subprocess.check_output(
        ["node", "--experimental-strip-types", "--input-type=module", "-e", NODE],
        cwd=ROOT, text=True, input=json.dumps(dict(market=market, cases=cases)))
    totals = Counter()
    for line in output.splitlines():
        item = json.loads(line, parse_float=D)
        ticker, cutoff, level = item["id"], item["asOf"], item["threshold"]
        missing.remove((ticker, cutoff, level))
        expected = reference(*paths[ticker, cutoff], level)
        check(item["result"], expected, f"{ticker} asOf={cutoff} threshold={level}")
        totals.update(analyses=1, events=len(expected["events"]),
                      open=sum(e["recoveryDate"] is None for e in expected["events"]))
        for horizon, stat in zip(HORIZONS, expected["stats"]):
            totals[horizon] += stat["n"]
    if missing or not totals["open"] or not totals[36]:
        raise AssertionError(f"Insufficient drawdown coverage. Missing {missing}")
    print(f"{label}, {totals['analyses']} analyses, {totals['events']} event checks "
          f"({totals['open']} unrecovered), "
          f"{totals[6]}/{totals[12]}/{totals[36]} valid 6/12/36-month returns")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("local", nargs="?", type=Path)
    local = parser.parse_args().local
    market = json.loads(local.read_text(encoding="utf-8")) if local else dict(instruments=fixtures())
    assets = market["instruments"]
    paths = {(ticker, None): observations(series) for ticker, series in assets.items()}
    verify(market, paths, THRESHOLDS,
           f"{len(assets)} {'local' if local else 'synthetic'} instruments at final close")
    replay = market if local else replay_market()
    snapshots, coverage = historical_paths(replay["instruments"])
    verify(replay, snapshots, AS_OF_THRESHOLDS,
           f"{len(replay['instruments'])} {'local' if local else 'synthetic'} instruments "
           f"at {len(snapshots)} historical cutoffs "
           f"({coverage['pre_split']} before splits, {coverage['later_recovery']} before recoveries)")


if __name__ == "__main__":
    main()
