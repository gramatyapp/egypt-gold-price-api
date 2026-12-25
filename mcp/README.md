# Gramaty MCP server: gold prices in Egypt for AI assistants

A small local [MCP](https://modelcontextprotocol.io) server that lets Claude, Cursor and other AI tools answer questions
about gold prices in Egypt from the free [Gramaty API](https://gramaty.app/api/en): the live price and the daily archive
since 1996-01-01. It runs on your machine, needs **no key and no install** (one file, Node.js 18 or newer), and every
answer carries the source line and the Gramaty page for the same numbers.

| Tool | Arguments | Answers |
|---|---|---|
| `gold_price_now` | none | Live price, every karat and the gold pound, buy and sell |
| `gold_price_on_day` | `date` (YYYY-MM-DD) | One day: open, high, low, close, close sell, change |
| `gold_price_week` | `date` (any day of the week) | A Sunday–Saturday week and each of its days |
| `gold_price_month` | `year`, `month` | A month and each of its days |
| `gold_price_year` | `year` | A year and each of its months |
| `gold_price_all_years` | none | 21k open, high, low and close of every year in the archive |

## Set up

Download [`server.mjs`](server.mjs) (or clone this repository), then point your client at it.

**Claude Code**

```sh
claude mcp add gramaty -- node /path/to/egypt-gold-price-api/mcp/server.mjs
```

**Claude Desktop** (Settings → Developer → Edit config), **Cursor** (`.cursor/mcp.json`) and most other clients:

```json
{
  "mcpServers": {
    "gramaty": { "command": "node", "args": ["/path/to/egypt-gold-price-api/mcp/server.mjs"] }
  }
}
```

On Windows write the path with forward slashes, e.g. `"C:/Users/you/egypt-gold-price-api/mcp/server.mjs"`.

Then ask, for example: «كام سعر جرام الذهب عيار 21 النهارده؟» or "How did 21k gold move in Egypt in 2024, month by month?"

## Notes

- Prices are EGP per gram of raw gold, without making charges; the gold pound is per coin (8 g of 21k).
  `buy` = what a customer pays a shop, `sell` = what a shop pays.
- The older prices: most days before 2009, and some until March 2016, are calculated from official monthly averages, that
  day's world gold price and USD/EGP rate, and the nearest published prices. [How](https://gramaty.app/methodology).
- Data license: [CC BY 4.0](../LICENSE-DATA). Credit «Gramaty (gramaty.app)» and link the page
  in each answer.
- No AI client? Every answer is a plain file you can fetch yourself: see the [main README](../README.md).
