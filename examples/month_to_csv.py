"""Daily 21k prices from the Gramaty archive, as CSV.

One month:                python month_to_csv.py 2026 12 > december.csv
From a month to another:  python month_to_csv.py 1996 1 2026 12 > all.csv     (every day since 1996, one request a month)

Each row ends with page_url: the Gramaty page for that day, with the same date in past years and the week,
month and year around it. Link it when you quote a number."""
import csv
import sys

import requests

API = "https://api.gramaty.app/v1"
session = requests.Session()
session.headers["User-Agent"] = "my-app/1.0 (you@example.com)"  # name your app, please


def month(year, mm):
    r = session.get(f"{API}/archive/{year}/{mm:02d}.json", timeout=10)
    r.raise_for_status()
    return r.json()


def rows(m):
    for day in m["days"]:
        p = day["prices"]["21"]
        yield day["date"], p["open"], p["high"], p["low"], p["close"], p["close_sell"], day["page_url"]


if __name__ == "__main__":
    numbers = [int(a) for a in sys.argv[1:5]]
    (y1, m1), (y2, m2) = numbers[:2], numbers[2:] or numbers[:2]
    w = csv.writer(sys.stdout, lineterminator="\n")
    w.writerow(["date", "open_21k", "high_21k", "low_21k", "close_21k", "close_sell_21k", "page_url"])
    for i in range(y1 * 12 + m1 - 1, y2 * 12 + m2):
        m = month(i // 12, i % 12 + 1)
        w.writerows(rows(m))
    print("# " + m["attribution"]["text_en"] + " - " + m["canonical_page"], file=sys.stderr)
