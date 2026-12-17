"""Live gold price in Egypt from the Gramaty API (https://gramaty.app/api). Needs: pip install requests"""
import requests

API = "https://api.gramaty.app/v1"
HEADERS = {"User-Agent": "my-app/1.0 (you@example.com)"}  # name your app, please


def latest():
    r = requests.get(API + "/latest.json", headers=HEADERS, timeout=10)
    r.raise_for_status()
    return r.json()


if __name__ == "__main__":
    d = latest()
    for karat in ("24", "22", "21", "18", "14"):
        p = d["prices"][karat]
        print(f"{karat}k  buy {p['buy']:>8,}  sell {p['sell']:>8,}  EGP/g")
    pound = d["prices"]["gold_pound"]
    print(f"gold pound  buy {pound['buy']:,}  sell {pound['sell']:,}  EGP")
    print("checked at", d["checked_at"], "-", d["attribution"]["text_en"])
    # The same numbers on a page you can link to (comparisons and the archive are there too)
    print("page:", d["canonical_page"])
