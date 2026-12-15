# Gramaty Egypt Gold Price API

Free JSON API for **gold prices in Egypt**: the live price of every karat (24, 22, 21, 18, 14) and the gold pound,
every minute during market hours, and a **daily archive since 2016-03-03**. No sign-up, no key.

- Docs: **https://gramaty.app/api** (Arabic + English)
- Base URL: `https://api.gramaty.app/v1`
- OpenAPI 3.1: [`openapi.json`](openapi.json) (live copy: https://api.gramaty.app/openapi.json)
- Data license: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), attribution required
- Contact: api@gramaty.app · Questions and bug reports: open an issue here

> أسعار الذهب في مصر بصيغة JSON، مجاناً ومن غير تسجيل ولا مفتاح: السعر الحي لكل الأعيرة والجنيه الذهب كل دقيقة
> خلال ساعات سوق الذهب، وأرشيف يومي من 3 مارس 2016. التوثيق بالعربي: https://gramaty.app/api

## Quick start

```sh
curl -s https://api.gramaty.app/v1/latest.json
curl -s https://api.gramaty.app/v1/archive/2026/12/14.json
```

```json
{
  "type": "latest",
  "checked_at": "2026-12-15T17:47:04Z",
  "currency": "EGP",
  "unit": "gram",
  "prices": {
    "21": { "buy": 5860, "sell": 5840 },
    "gold_pound": { "buy": 46880, "sell": 46720, "grams_21k": 8 }
  },
  "attribution": { "required": true, "text_en": "Source: Gramaty (gramaty.app)", "url": "https://gramaty.app/prices" }
}
```

(Shortened. Each file also carries every karat, `license`, `canonical_page`, `methodology` and `docs`.)

More in [`examples/`](examples): Python, JavaScript, Excel Power Query, curl + jq.

## Endpoints

| Path | What | Cache |
|---|---|---|
| `/v1/latest.json` | Live price, every karat and the gold pound | 1 minute |
| `/v1/archive/index.json` | Available years and URL templates | 10 minutes |
| `/v1/archive/{yyyy}.json` | A year and its months | 1 year once complete, 1 hour for the current year |
| `/v1/archive/{yyyy}/{mm}.json` | A month with every day | 1 year once complete, 1 hour for the current month |
| `/v1/archive/{yyyy}/{mm}/{dd}.json` | A day | 1 year (never changes) |
| `/v1/archive/{yyyy}/{mm}/{dd}/week.json` | A Sunday–Saturday week (`dd` = Saturday) | 1 year (never changes) |

## What the numbers mean

- **`buy`** = what the customer pays the shop (the higher number). **`sell`** = what the shop pays the customer (the lower number).
- Prices are EGP per gram of raw gold, **without making charges**; the gold pound is per coin (8 g of 21k).
- In archive files `open`/`high`/`low`/`close` are buy prices and `close_sell` is the sell price at close.
- 21k is Egypt's reference karat. In the archive the other karats are 21k × karat ÷ 21 (one decimal before 2023);
  since 2026-11-03 each karat's close is the market's own published price. The field `other_karats` says which.
- Dates are Cairo dates (`YYYY-MM-DD`), times are UTC ISO 8601. Missing values are `null`, never omitted.
- If `checked_at` is older than 5 minutes during market hours (11 am to midnight, Cairo), the data is late.
- How prices are collected and checked: https://gramaty.app/methodology

## Fair use

No limits and no key. Please:

1. cache on your side, and request `latest.json` at most once a minute (it never changes faster);
2. download finished archive files once (they never change);
3. send a `User-Agent` that names your app, so we can reach you before any change.

## Attribution (required by CC BY 4.0)

```html
المصدر: <a href="https://gramaty.app/prices">جراماتي (gramaty.app)</a>
```

```text
Source: Gramaty (gramaty.app), https://gramaty.app/prices
```

Link to the page in the file's `canonical_page` when you can.

## Stability

`v1` is stable: fields are only ever added, never removed, renamed or redefined. A breaking change ships as `/v2`
next to `/v1`, and `/v1` keeps working for at least 12 months after the announcement, with `Deprecation` and
`Sunset` headers. Every file is validated against the schemas in `openapi.json` before upload.
See [`CHANGELOG.md`](CHANGELOG.md).

## License

- **Data** (prices and archive): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), credit «Gramaty (gramaty.app)».
- **Code in this repository** (examples): [MIT](LICENSE).

Prices are indicative for the Egyptian gold market, not a shop's price and not investment advice.
This repository holds documentation and examples only; the files themselves are served from `api.gramaty.app`.
