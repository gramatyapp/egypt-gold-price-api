"""One month of daily 21k closes from the Gramaty archive, as CSV. Usage: python month_to_csv.py 2026 12 > dec.csv"""
import csv
import sys

import requests

API = "https://api.gramaty.app/v1"
HEADERS = {"User-Agent": "my-app/1.0 (you@example.com)"}


def month(year, mm):
    r = requests.get(f"{API}/archive/{year}/{mm:02d}.json", headers=HEADERS, timeout=10)
    r.raise_for_status()
    return r.json()


def rows(m):
    for day in m["days"]:
        p = day["prices"]["21"]
        yield day["date"], p["open"], p["high"], p["low"], p["close"], p["close_sell"]


if __name__ == "__main__":
    m = month(int(sys.argv[1]), int(sys.argv[2]))
    w = csv.writer(sys.stdout)
    w.writerow(["date", "open_21k", "high_21k", "low_21k", "close_21k", "close_sell_21k"])
    w.writerows(rows(m))
    print("# " + m["attribution"]["text_en"], file=sys.stderr)
