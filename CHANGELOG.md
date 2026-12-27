# Changelog

All notable changes to the Gramaty Egypt Gold Price API. `v1` only ever gains fields; see the stability promise in the README.

## 2026-12-27

- Today's date now has a file at its own address: `/v1/archive/{yyyy}/{mm}/{dd}.json` has the price now in `buy` and `sell`, the day's
  open, high and low so far, and `"complete": false`. `close` and `close_sell` are `null` until the gold market closes, and the finished
  day takes the same address just after midnight, Cairo time. No field changed in the files of finished days.
- `openapi.json` 1.2.0 describes it (`DayInProgress`), and 1.2.1 lists every reply the API gives: `301` for a month or a day written
  without its zero, `302` for a date that does not exist, and any other reply (wait a few seconds and send the same request again).
- MCP server 1.2.0: the day tool answers for today too.
- Day and week files are now cached for one day in their first week, then for a year.

## 2026-12-25

- The archive now starts on 1996-01-01 (it started on 2016-03-03), with the same URLs and fields. The files for 2016,
  March 2016 and its first week now include the days before, and `/v1/archive/2016/03/03.json` now has a previous day.
- Prices before 2003 have two decimals for the calculated karats and one for the gold pound, so buy and sell never round to
  the same number.
- `openapi.json` 1.1.0: clear operation names (`getLatest`, `getArchiveIndex`, `getArchiveYear`, `getArchiveMonth`,
  `getArchiveDay`, `getArchiveWeek`). If you generated a client from the old file, its method names change when you regenerate it.
  The schemas no longer forbid extra fields, because v1 may gain some.
- `more_on_gramaty` gained links: gold bars and coins, the gold encyclopedia, the studio, the Android app's guide and the status page.
- A guessed address now helps instead of refusing: `/v1/prices`, `/v1/today` and `/latest` lead to `latest.json`, `/v1/archive/` and
  `/v1/history` to `index.json`, a date without `.json` to its file, and any other address under `/v1` to the guide, `llms.txt`.
- A browser page that sends extra headers with its request (a CORS preflight) now gets an answer.
- MCP server 1.1.0: a week tool, an all-years tool, and the credit line in Arabic too.
- Examples: `chart.html` draws every year since 1996 (`data-file="all"`), `=GRAMATY_YEARS()` in Google Sheets, `month_to_csv.py`
  takes a range of months, and the Colab notebook charts all the years and saves any period day by day.
- `CITATION.cff` for the «Cite this repository» button, and the data license (CC BY 4.0) in its own file, `LICENSE-DATA`.
- The documentation is now two pages: [English](https://gramaty.app/api/en) and [Arabic](https://gramaty.app/api).

## 2026-12-18

- New example: a gold price chart for any web page (`examples/chart.html`): one `<div>` and one script, no library,
  drawn from a year or month archive file, with the required source link. No field changed.

## 2026-12-17

- New ready-made examples: an MCP server for AI tools (`mcp/`), a WordPress plugin, a Google Sheets function, a Colab notebook
  and a Postman collection, plus a full Arabic README. No field changed.

## 2026-12-16

- Usage clarified: call archive files directly whenever you need them instead of keeping a copy.
- Added `/.well-known/security.txt`. No field changed.

## 2026-12-15: v1

- First release: `latest.json` (live price every minute during market hours) and the daily archive since 2016-03-03
  (day, Sunday–Saturday week, month, year, index).
