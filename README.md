# Gramaty Egypt Gold Price API

[![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/gramatyapp/egypt-gold-price-api/blob/main/examples/gramaty_colab.ipynb)

English · [العربية](README.ar.md)

Free JSON API for **gold prices in Egypt**: the live price of every karat (24, 22, 21, 18, 14) and the gold pound,
every minute during market hours, and a **daily archive since 1996-01-01**. No sign-up, no key, no daily cap.

<a href="https://gramaty.app/prices/archive">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/gold-price-egypt-en-dark.png">
  <img src="assets/gold-price-egypt-en-light.png" width="820" alt="21k gold in Egypt at the end of each year, in EGP per gram: 36.8 in 1996, 80.2 in 2003, 228.5 in 2010, 630 in 2016, 1,670 in 2022 and 5,825 in 2025">
</picture>
</a>

- Docs: **https://gramaty.app/api/en** ([Arabic](https://gramaty.app/api))
- Base URL: `https://api.gramaty.app/v1`
- OpenAPI 3.1: [`openapi.json`](openapi.json) (live copy: https://api.gramaty.app/openapi.json)
- Data license: [CC BY 4.0](LICENSE-DATA), attribution required
- Contact: api@gramaty.app · Questions and bug reports: open an issue here

> أسعار الذهب في مصر بصيغة JSON، مجاناً وبلا تسجيل ولا مفتاح: السعر الحي لكل الأعيرة والجنيه الذهب كل دقيقة
> خلال ساعات سوق الذهب، وأرشيف يومي من 1 يناير 1996. الشرح الكامل بالعربي: [README.ar.md](README.ar.md)

## Pick your way

| You are | Start with |
|---|---|
| A website or blog owner | No code: the [ready price card](https://studio.gramaty.app/embed) (in Arabic). Or the [WordPress plugin](examples/wordpress/gramaty-gold-price.php) (`[gramaty_gold]`), or a [price chart](examples/chart.html) for any page (one `<div>` + one script, no library) |
| A journalist or researcher | The Gramaty page of each day, [Gramaty Studio](https://studio.gramaty.app) for charts and tables, and the [ready citation](#citing-gramaty) |
| Working in a spreadsheet | [Google Sheets](examples/google-sheets.gs) (`=GRAMATY("21")` for now, `=GRAMATY_YEARS()` for every year since 1996) or [Excel Power Query](examples/excel-month.pq) |
| A developer | [curl](examples/curl.sh), [Python](examples/latest.py), [JavaScript](examples/latest.mjs), [`openapi.json`](openapi.json), [Postman](postman/gramaty.postman_collection.json) |
| A data analyst | The [Colab notebook](examples/gramaty_colab.ipynb) (pandas + charts, one click), or [any months to CSV](examples/month_to_csv.py), up to every day since 1996 |
| Building with AI | The [MCP server](mcp/) (Claude, Cursor), [`openapi.json`](https://api.gramaty.app/openapi.json) for ChatGPT Actions, [`llms.txt`](https://api.gramaty.app/llms.txt) |

## Quick start

```sh
curl -s https://api.gramaty.app/v1/latest.json
curl -s https://api.gramaty.app/v1/archive/2026/12/14.json

# every year since 1996 in one request: the 21k close at the end of each
curl -s https://api.gramaty.app/v1/archive/index.json | jq -r '.years[] | [.year, .prices_21k.close] | @tsv'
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
  "canonical_page": "https://gramaty.app/prices",
  "attribution": { "required": true, "text_en": "Source: Gramaty (gramaty.app)", "url": "https://gramaty.app/prices" }
}
```

(Shortened. Each file also carries every karat, `license`, `methodology` and `docs`.)

## Endpoints

| Path | What | Cache |
|---|---|---|
| `/v1/latest.json` | Live price, every karat and the gold pound | 1 minute |
| `/v1/archive/index.json` | Every year since 1996 with its 21k open, high, low and close, the list of months, and the URL templates | 10 minutes |
| `/v1/archive/{yyyy}.json` | A year and its months | 1 year once complete, 1 hour for the current year |
| `/v1/archive/{yyyy}/{mm}.json` | A month with every day | 1 year once complete, 1 hour for the current month |
| `/v1/archive/{yyyy}/{mm}/{dd}.json` | A day, today included | 1 minute for today, 1 day in its first week, then 1 year |
| `/v1/archive/{yyyy}/{mm}/{dd}/week.json` | A Sunday–Saturday week (`dd` = Saturday) | 1 day in its first week, then 1 year |

Today's date has a file too: the price now in `buy` and `sell`, the day's open, high and low so far, and `"complete": false`. The
finished day, with its close, takes the same address just after midnight, Cairo time. A date after today returns `404`.
A guessed address such as `/v1/prices`, or a date without `.json`, takes you to the right file; any other address under
`/v1` takes you to the plain-text guide, `llms.txt`. If your code builds addresses, check that the answer is JSON.

## What the numbers mean

- **`buy`** = what the customer pays the shop (the higher number). **`sell`** = what the shop pays the customer (the lower number).
- Prices are EGP per gram of raw gold, **without making charges**; the gold pound is per coin (8 g of 21k).
- In archive files `open`/`high`/`low`/`close` are buy prices and `close_sell` is the sell price at close.
- 21k is Egypt's reference karat. In the archive the other karats are 21k × karat ÷ 21 (one decimal before 2023, two before 2003);
  since 2026-11-03 each karat's close is the market's own published price. The field `other_karats` says which.
- The older prices: most days before 2009, and some until March 2016, are calculated from official monthly averages, that
  day's world gold price and USD/EGP rate, and the nearest published prices. [How](https://gramaty.app/methodology).
- Dates are Cairo dates (`YYYY-MM-DD`), times are UTC ISO 8601. Missing values are `null`, never omitted.
- The gold market in Egypt is open every day of the week, 11 am to midnight Cairo time, and `checked_at` is renewed every
  minute while it is open. World markets are closed on Saturday and Sunday, so the price moves little on those two days.
- How prices are collected and checked: https://gramaty.app/methodology

## Beyond the API: the Gramaty pages and app

The API gives the raw numbers. Every file links its page on gramaty.app (`canonical_page`, and `page_url` for each day
and month), where you also get what is **not** in the files:

- **Each day's page** in the [archive](https://gramaty.app/prices/archive): the same date in every year since 1996,
  and the week, month and year around it.
- [All-time records](https://gramaty.app/prices/records) and [yesterday's close](https://gramaty.app/prices/yesterday).
- [Gold bars and coins](https://gramaty.app/prices/bullion) at the Egyptian companies, with each one's making charge and cashback.
- **[The Gramaty encyclopedia](https://learn.gramaty.app)** (in Arabic): 250 articles on buying, selling, saving, zakat and hallmarks, each with its sources.
- **[Ask Gramaty](https://ask.gramaty.app)** (in Arabic): one box for a price, a weight, a date or a question.
- The [making-charges calculator](https://gramaty.app/calculator) and the [zakat nisab and calculator](https://gramaty.app/zakat).
- **[Gramaty Studio](https://studio.gramaty.app)** for journalists and researchers, no code: compare any two dates since 1996,
  make chart images for a story, and copy ready tables and citations. Every image and table carries the source and its page.
- **The Gramaty app** for Android, free with no account and no ads: it values the gold you own at today's sell price,
  shows your profit after making charges, and works out your zakat.
  [See every screen](https://app.gramaty.app) or [get it on Google Play](https://play.google.com/store/apps/details?id=app.gramaty&referrer=utm_source%3Dgithub%26utm_medium%3Dapi-repo).

## For AI assistants and agents

- **MCP** (Claude Desktop, Claude Code, Cursor and others): the local server in [`mcp/`](mcp/), one file, no key.
- **ChatGPT custom GPT Actions** and other OpenAPI tools: import `https://api.gramaty.app/openapi.json`; every path
  has a description.
- **[`llms.txt`](https://api.gramaty.app/llms.txt)** for the API and [gramaty.app/llms.txt](https://gramaty.app/llms.txt) for the site.
- AI systems and search engines are welcome to read, quote, answer from and train on every file, free and without asking.
  When you quote a number, keep the credit: «Gramaty (gramaty.app)» with the page link that comes in each answer.

## Citing Gramaty

Quote the number with its date and link the **page** (not the JSON file):

> سعر جرام الذهب عيار 21 في مصر يوم 14 ديسمبر 2026: 5,850 جنيه للشراء عند الإغلاق، وفق أرشيف جراماتي
> (https://gramaty.app/prices/archive/2026/12/14).

> The 21k gold price in Egypt closed at EGP 5,850 per gram on 14 December 2026, according to Gramaty
> (https://gramaty.app/prices/archive/2026/12/14).

For a paper or a thesis, use **Cite this repository** in the About box of the [repository page](https://github.com/gramatyapp/egypt-gold-price-api): APA and BibTeX, ready to copy.

## Fair use

No limits, no key and no daily cap: build on it directly from your site, blog or app.

1. **Archive:** call the files whenever you need them; there is no need to keep a copy. Their URLs never change,
   and finished files are cached for a year, so they come back fast every time.
2. **Live price:** from a browser page call `latest.json` directly (CORS is open). From your own server request it
   at most once a minute; it never changes faster.
3. Send a `User-Agent` that names your app, so we can reach you before any change.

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
See [`CHANGELOG.md`](CHANGELOG.md). Live service status: [status.gramaty.app](https://status.gramaty.app).

## License

- **Data** (prices and archive): [CC BY 4.0](LICENSE-DATA), credit «Gramaty (gramaty.app)».
- **Code in this repository** (examples, MCP server, plugin): [MIT](LICENSE).

Prices are indicative for the Egyptian gold market, not a shop's price and not investment advice.
This repository holds documentation and examples only; the files themselves are served from `api.gramaty.app`.
