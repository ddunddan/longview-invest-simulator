"""Convert an existing Yahoo/FRED snapshot to a private local JSON file.

The original downloads must match the manifest. This script does not download
market data and does not grant permission to publish or redistribute it.
"""

import argparse
import csv
import gzip
import hashlib
import io
import json
import os
import tempfile
from datetime import date, datetime
from decimal import Decimal, InvalidOperation, localcontext
from pathlib import Path
from zoneinfo import ZoneInfo


SYMBOLS = (
    "VOO", "QQQ", "SCHD", "SMH", "SPY", "AAPL", "NVDA", "MSFT",
    "VTI", "VT", "SOXX", "XLP", "XLV", "GLD", "ARKX", "TQQQ",
)
# Yahoo links an earlier product to this reused ticker. VanEck publishes the
# current ETF inception at https://www.vaneck.com/us/en/investments/semiconductor-etf-smh/
FIRST_CURRENT_FUND_DATE = {"SMH": "2011-12-20"}
PLACES = Decimal("0.000000000001")
REPO_ROOT = Path(__file__).resolve().parents[1]


def unique_keys(pairs):
    values = {}
    for key, value in pairs:
        if key in values:
            raise ValueError("duplicate JSON key")
        values[key] = value
    return values


def load_json(raw):
    return json.loads(raw, parse_float=Decimal, object_pairs_hook=unique_keys)


def verified_gzip(path, expected_hash):
    raw = gzip.decompress(path.read_bytes())
    if hashlib.sha256(raw).hexdigest() != expected_hash:
        raise ValueError(f"{path.name} SHA-256 mismatch")
    return raw


def iso_day(value):
    day = date.fromisoformat(value).isoformat()
    if day != value:
        raise ValueError("expected YYYY-MM-DD date")
    return day


def exchange_day(timestamp, zone):
    if type(timestamp) is not int:
        raise ValueError("expected integer exchange timestamp")
    return datetime.fromtimestamp(timestamp, zone).date().isoformat()


def positive(value):
    if not isinstance(value, (Decimal, int)) or isinstance(value, bool):
        raise ValueError("missing or invalid numeric observation")
    result = Decimal(value)
    if not result.is_finite() or result <= 0:
        raise ValueError("nonpositive or invalid numeric observation")
    return result


def decimal_string(value):
    rounded = value.quantize(PLACES)
    if rounded <= 0:
        raise ValueError("value rounds to zero at 12 decimal places")
    return format(rounded, "f").rstrip("0").rstrip(".")


def check_coverage(days, *, count, first, last):
    if not days or (len(days), days[0], days[-1]) != (count, first, last):
        raise ValueError("observations do not match manifest coverage")


def read_fx(folder, meta, as_of):
    raw = verified_gzip(folder / "DEXKOUS.csv.gz", meta["sha256"])
    rows = csv.DictReader(io.StringIO(raw.decode("utf-8")), strict=True)
    if rows.fieldnames != ["observation_date", "DEXKOUS"]:
        raise ValueError("unexpected DEXKOUS CSV header")
    rates = {}
    previous = ""
    for row in rows:
        if None in row or None in row.values():
            raise ValueError("incomplete DEXKOUS row")
        day = iso_day(row["observation_date"])
        if previous >= day:
            raise ValueError("duplicate or unsorted DEXKOUS date")
        previous = day
        # FRED marks non-observations (including holidays). Keep those dates
        # absent so the caller can apply a separate dated FX selection policy.
        if day < as_of and row["DEXKOUS"] not in (".", ""):
            rates[day] = decimal_string(positive(Decimal(row["DEXKOUS"])))
    check_coverage(list(rates), count=meta["count"], first=meta["first"], last=meta["last"])
    return rates


def read_events(events, days, zone):
    if set(events) - {"splits", "dividends"}:
        raise ValueError("unsupported corporate action")
    splits = {}
    dividends = {}
    for kind, output in (("splits", splits), ("dividends", dividends)):
        for key, event in events.get(kind, {}).items():
            timestamp = event["date"]
            day = exchange_day(timestamp, zone)
            if str(timestamp) != key or day not in days or day in output:
                raise ValueError(f"{kind}: missing, duplicate or mismatched event date")
            if kind == "dividends":
                output[day] = positive(event["amount"])
            else:
                numerator = positive(event["numerator"])
                denominator = positive(event["denominator"])
                a, b = (positive(Decimal(part)) for part in event["splitRatio"].split(":"))
                if numerator * b != denominator * a or numerator == denominator:
                    raise ValueError("inconsistent or identity split ratio")
                output[day] = numerator / denominator
    return splits, dividends


def check_dividend_adjustments(dates, closes, adjusted, dividends):
    # Adjusted prices are a cross-check only. Undoing a dividend adjustment
    # between adjacent sessions implies an amount in the quoted share basis.
    # Allow rounding noise in Yahoo floats and three-decimal distribution data.
    for previous, current in zip(dates, dates[1:]):
        previous_ratio = adjusted[previous] / closes[previous]
        current_ratio = adjusted[current] / closes[current]
        implied = closes[previous] * (1 - previous_ratio / current_ratio)
        reported = dividends.get(current, Decimal(0))
        tolerance = max(Decimal("0.0007"), reported * Decimal("0.04"))
        if abs(implied - reported) > tolerance:
            raise ValueError(f"dividend events and adjusted closes disagree on {current}")


def read_instrument(folder, symbol, meta, as_of, fx_last):
    raw = verified_gzip(folder / f"{symbol}.json.gz", meta["sha256"])
    chart = load_json(raw)["chart"]
    if chart["error"] is not None or len(chart["result"]) != 1:
        raise ValueError("invalid chart result")
    result = chart["result"][0]
    quote = result["meta"]
    if (
        quote["symbol"] != symbol
        or quote["currency"] != meta["currency"]
        or quote["currency"] != "USD"
        or quote["instrumentType"] not in {"ETF", "EQUITY"}
        or quote["dataGranularity"] != "1d"
    ):
        raise ValueError("unexpected USD daily price series")
    zone = ZoneInfo(quote["exchangeTimezoneName"])
    times = result["timestamp"]
    close_values = result["indicators"]["quote"][0]["close"]
    adjusted_values = result["indicators"]["adjclose"][0]["adjclose"]
    if not (len(times) == len(close_values) == len(adjusted_values)):
        raise ValueError("price and timestamp lengths differ")

    closes = {}
    adjusted = {}
    previous = ""
    for timestamp, close, adjusted_close in zip(times, close_values, adjusted_values):
        day = exchange_day(timestamp, zone)
        if previous >= day:
            raise ValueError("duplicate or unsorted session date")
        previous = day
        if day < as_of:
            closes[day] = positive(close)
            adjusted[day] = positive(adjusted_close)
    dates = list(closes)
    check_coverage(dates, count=meta["count"], first=meta["first"], last=meta["priceLast"])
    if meta["skippedNulls"] != 0 or meta.get("missing") or min(dates[-1], fx_last) != meta["last"]:
        raise ValueError("manifest reports missing or inconsistent observations")

    splits, dividends = read_events(result.get("events", {}), closes, zone)
    if (len(splits), len(dividends)) != (meta["splits"], meta["dividends"]):
        raise ValueError("corporate action counts do not match manifest")
    check_dividend_adjustments(dates, closes, adjusted, dividends)

    first = FIRST_CURRENT_FUND_DATE.get(symbol, dates[0])
    dates = [day for day in dates if day >= first]
    if not dates:
        raise ValueError("no prices for the current instrument")
    prices = {}
    distributions = []
    future_split_ratio = Decimal(1)
    for day in reversed(dates):
        # A split-day close and distribution are already in post-split units.
        # Restore the share basis of the session using strictly later splits.
        prices[day] = decimal_string(closes[day] * future_split_ratio)
        if day in dividends:
            distributions.append({
                "date": day,
                "perShare": decimal_string(dividends[day] * future_split_ratio),
                "payDate": None,
            })
        if day in splits:
            future_split_ratio *= splits[day]
    return {
        "prices": {day: prices[day] for day in dates},
        "adjusted": {day: decimal_string(adjusted[day]) for day in dates},
        "splits": {day: decimal_string(splits[day]) for day in dates if day in splits},
        "dividends": list(reversed(distributions)),
    }


def build(folder):
    manifest = load_json((folder / "manifest.json").read_bytes())
    as_of = iso_day(manifest["asOf"])
    with localcontext() as context:
        context.prec = 60
        fx = read_fx(folder, manifest["fx"], as_of)
        fx_last = next(reversed(fx))
        instruments = {}
        for symbol in SYMBOLS:
            meta = manifest["catalog"].get(symbol)
            if meta is None:
                if (folder / f"{symbol}.json.gz").exists():
                    raise ValueError(f"{symbol}: file is missing from manifest")
                continue
            try:
                instruments[symbol] = read_instrument(folder, symbol, meta, as_of, fx_last)
            except (ValueError, OSError, KeyError, TypeError, IndexError, ArithmeticError) as error:
                raise ValueError(f"{symbol}: {error}") from error
    if not instruments:
        raise ValueError("no supported symbols in manifest")

    # Same-market peers help catch omissions that were never represented by a
    # null timestamp. Do not fill gaps or charge holiday observations as errors.
    sessions = set().union(*(data["prices"] for data in instruments.values()))
    for symbol, data in instruments.items():
        prices = data["prices"]
        first, last = next(iter(prices)), next(reversed(prices))
        missing = sorted(day for day in sessions if first < day < last and day not in prices)
        if missing:
            raise ValueError(f"{symbol}: missing session {missing[0]}")
    return {
        "version": 1,
        "asOf": as_of,
        "source": "Yahoo Finance · FRED DEXKOUS",
        "fx": fx,
        "instruments": instruments,
    }


def write_private(output, data):
    # mkstemp supplies owner-only permissions. Replace atomically once valid.
    descriptor, path = tempfile.mkstemp(dir=output.parent, prefix=".longviewbird-")
    try:
        with os.fdopen(descriptor, "w", encoding="utf-8") as stream:
            json.dump(data, stream, separators=(",", ":"), ensure_ascii=False, allow_nan=False)
            stream.write("\n")
        os.replace(path, output)
    finally:
        Path(path).unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True, type=Path, help="existing snapshot directory")
    parser.add_argument("--output", required=True, type=Path, help="JSON file outside this repository")
    args = parser.parse_args()
    source, output = args.source.resolve(), args.output.resolve()
    if output.is_relative_to(REPO_ROOT) or output.is_relative_to(source):
        parser.error("choose an output outside the repository and source snapshot")
    try:
        data = build(source)
        write_private(output, data)
    except (ValueError, OSError, KeyError, TypeError, IndexError, InvalidOperation, csv.Error) as error:
        parser.exit(1, f"Conversion failed: {error}\n")
    instruments = data["instruments"]
    for symbol, item in instruments.items():
        prices = item["prices"]
        print(f"{symbol}: {next(iter(prices))} through {next(reversed(prices))} ({len(prices):,} sessions)")
    print(f"Converted {len(instruments)} instruments and {len(data['fx']):,} FX observations to private JSON.")
    absent = [symbol for symbol in SYMBOLS if symbol not in instruments]
    if absent:
        print(f"Unavailable in this snapshot: {', '.join(absent)}")


if __name__ == "__main__":
    main()
