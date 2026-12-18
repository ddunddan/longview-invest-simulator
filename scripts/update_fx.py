"""Build the public USD/KRW reference file directly from the Board's H.10 release."""
import hashlib
import json
import re
import subprocess
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path

SOURCE = "https://www.federalreserve.gov/releases/h10/hist/dat00_ko.htm"
TARGET = Path(__file__).resolve().parents[1] / "public" / "h10-krw.json"


def convert(raw):
    matches = re.findall(r'<th id="r1" headers="a1">\s*(\d+-[A-Z]{3}-\d+)\s*</th>\s*'
                         r'<td [^>]*>\s*([\d.]+|ND)\s*</td>', raw)
    if len(matches) < 6000 or len(matches) != raw.count('<th id="r1" headers="a1">'):
        raise ValueError("Unexpected Board H.10 format or incomplete table")
    fx, last = {}, None
    for text, rate in matches:
        day = datetime.strptime(text, "%d-%b-%y").date()
        if last and (day - last).days not in (1, 3):
            raise ValueError(f"Missing or duplicate date near {day}")
        last = day
        if rate != "ND":
            if not Decimal(rate).is_finite() or Decimal(rate) <= 0:
                raise ValueError(f"Invalid USD/KRW observation on {day}")
            fx[day.isoformat()] = rate
    return fx


def main():
    archive = SOURCE.replace("dat00", "dat96")
    def download(url):
        return subprocess.check_output(["curl", "-fsSL", "--max-time", "25", url])
    old, raw = download(archive), download(SOURCE)
    stripped = re.sub(r"<[^>]+>", " ", old.decode("latin1").replace("&nbsp;", " "))
    matches = re.findall(r"(\d+)-\s*([A-Za-z]{3})-\s*(\d\d)\s+(ND|[\d.]+)", stripped)
    if len(matches) < 2500:
        raise ValueError("Invalid 1990s archive format")
    fx = {}
    for day, month, year, rate in matches:
        stamp = datetime.strptime(f"{day}-{month}-{year}", "%d-%b-%y").date()
        if rate != "ND" and stamp.year >= 1996 and Decimal(rate) > 0:
            fx[stamp.isoformat()] = rate
    if len(fx)<950:
        raise ValueError("Insufficient 1990s reference rates")
    fx.update(convert(raw.decode("utf-8")))
    now = datetime.now(timezone.utc)
    end = max(fx)
    if end > now.date().isoformat():
        raise ValueError("Observation in the future")
    if TARGET.exists():
        previous = json.loads(TARGET.read_text())
        if end < previous["last"] or set(previous["fx"]) - set(fx):
            raise ValueError("Source regressed, retaining the previous snapshot")
    snapshot = {"source": "Board of Governors of the Federal Reserve System · H.10",
                "url": SOURCE, "archive": archive, "archiveSha256": hashlib.sha256(old).hexdigest(), "unit": "KRW per USD", "first": min(fx), "last": end,
                "fetchedAt": now.isoformat(), "sha256": hashlib.sha256(raw).hexdigest(), "fx": fx}
    temp = TARGET.with_suffix(".tmp")
    temp.write_text(json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")))
    temp.replace(TARGET)
    print(f"H.10 {len(fx)} observations {min(fx)} – {end}")


if __name__ == "__main__":
    main()
