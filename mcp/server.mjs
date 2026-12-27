#!/usr/bin/env node
// Gramaty gold prices for AI assistants: a local MCP server (stdio), no dependencies, Node 18+.
//
// It runs on your own machine and reads the free public API (https://api.gramaty.app), so it needs no key.
// Claude Desktop, Claude Code, Cursor and other MCP clients: see mcp/README.md.
//
// Every answer carries the source line and the Gramaty page for the same numbers (CC BY 4.0 asks for the credit).

import { pathToFileURL } from 'node:url';

const API = (process.env.GRAMATY_API_BASE || 'https://api.gramaty.app/v1').replace(/\/$/, '');
const VERSION = '1.2.0';
const PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const UA = `gramaty-mcp/${VERSION} (+https://github.com/gramatyapp/egypt-gold-price-api)`;
const FIRST_DAY = '1996-01-01';
// Boilerplate that every file repeats; the answer keeps the numbers, the dates, the source and the page.
const DROP = ['definitions', 'license', 'publisher', 'methodology', 'docs', 'attribution', 'canonical_page', 'api_version', 'links', 'url_templates', 'more_on_gramaty'];

const DATE = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description: `A Cairo date, YYYY-MM-DD (the archive starts ${FIRST_DAY})` };
const YEAR = { type: 'integer', minimum: Number(FIRST_DAY.slice(0, 4)), maximum: 2100, description: 'Year, e.g. 2025' };
const MONTH = { type: 'integer', minimum: 1, maximum: 12, description: 'Month 1-12' };

/** The Saturday that ends the Sunday-Saturday week of a date: week files are named by it. */
function weekEnd(date) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + (6 - d.getUTCDay()));
  return d.toISOString().slice(0, 10);
}

export const TOOLS = [
  {
    name: 'gold_price_now',
    description: 'Live gold price in Egypt now: EGP per gram for 24k, 22k, 21k, 18k, 14k and the gold pound (per coin), buy and sell, with the time it was last checked. "buy" is what a customer pays a shop; "sell" is what a shop pays.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    url: () => `${API}/latest.json`,
  },
  {
    name: 'gold_price_on_day',
    description: 'Gold price in Egypt on one day, past or today: open, high, low and close (buy) and the sell price at close, for every karat and the gold pound, and the change from the previous day. Today is marked complete: false until its market closes: buy and sell are the price now, and there is no close yet.',
    inputSchema: { type: 'object', properties: { date: DATE }, required: ['date'], additionalProperties: false },
    url: ({ date }) => `${API}/archive/${date.replaceAll('-', '/')}.json`,
  },
  {
    name: 'gold_price_week',
    description: 'Gold prices in Egypt for the week of a date (Sunday to Saturday): the week\'s open, high, low and close per karat, its change from the week before, and each day. Any date of the week works. The running week has no file until it ends.',
    inputSchema: { type: 'object', properties: { date: DATE }, required: ['date'], additionalProperties: false },
    url: ({ date }) => `${API}/archive/${weekEnd(date).replaceAll('-', '/')}/week.json`,
  },
  {
    name: 'gold_price_month',
    description: 'Gold prices in Egypt for one month: the month\'s open, high, low and close per karat, and every day of the month.',
    inputSchema: { type: 'object', properties: { year: YEAR, month: MONTH }, required: ['year', 'month'], additionalProperties: false },
    url: ({ year, month }) => `${API}/archive/${year}/${String(month).padStart(2, '0')}.json`,
  },
  {
    name: 'gold_price_year',
    description: `Gold prices in Egypt for one year (${FIRST_DAY.slice(0, 4)} onwards): the year's open, high, low and close per karat, and each month.`,
    inputSchema: { type: 'object', properties: { year: YEAR }, required: ['year'], additionalProperties: false },
    url: ({ year }) => `${API}/archive/${year}.json`,
  },
  {
    name: 'gold_price_all_years',
    description: 'The 21k gold price in Egypt for every year in the archive at once (open, high, low and close of each year), with the first and last archived day. Use it to compare years or to see how far back the archive goes.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    url: () => `${API}/archive/index.json`,
    // The index also lists the 370+ months with their URLs: nothing an answer needs
    pick: (d) => ({ ...d, months: undefined, latest_day: undefined, years: d.years?.map(({ year, complete, prices_21k: p }) => ({ year, complete, ...p })) }),
  },
];

function check(tool, args) {
  const a = args && typeof args === 'object' ? args : {};
  const { properties = {}, required = [] } = tool.inputSchema;
  for (const k of required) if (a[k] === undefined) return `missing "${k}"`;
  for (const [k, v] of Object.entries(a)) {
    const p = properties[k];
    if (!p) return `unknown argument "${k}"`;
    // The pattern alone lets 2026-02-31 through: a day that does not exist is a wrong argument, not a missing file
    if (p.type === 'string' && (typeof v !== 'string' || !new RegExp(p.pattern).test(v) || !isDay(v))) return `"${k}" must be a real date, YYYY-MM-DD`;
    if (p.type === 'integer' && (!Number.isInteger(v) || v < p.minimum || v > p.maximum)) return `"${k}" must be a whole number ${p.minimum}-${p.maximum}`;
  }
  return null;
}

function isDay(s) {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** One tool call: the trimmed JSON, then the source line and the page to link. Errors are tool results, not crashes. */
export async function callTool(name, args, fetchImpl = globalThis.fetch) {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return null;
  const bad = check(tool, args);
  if (bad) return { isError: true, content: [{ type: 'text', text: `Invalid arguments: ${bad}` }] };
  const url = tool.url(args || {});
  let res;
  try {
    res = await fetchImpl(url, { headers: { 'User-Agent': UA } });
  } catch (e) {
    return { isError: true, content: [{ type: 'text', text: `Could not reach the Gramaty API (${e.message}). Prices: https://gramaty.app/prices` }] };
  }
  // A date the API can never have (2099, for example) leads to its text guide, not to a JSON file
  const data = res.ok ? await res.json().catch(() => null) : null;
  if (res.status === 404 || res.status === 403 || (res.ok && !data)) {
    return { isError: true, content: [{ type: 'text', text: `No Gramaty file for that period (${url}). The archive has every day from ${FIRST_DAY} to today, and every week that has ended, so only a date before ${FIRST_DAY}, a future date or the running week has no file. Index: ${API}/archive/index.json` }] };
  }
  if (!res.ok) return { isError: true, content: [{ type: 'text', text: `Gramaty API answered HTTP ${res.status} for ${url}` }] };
  const out = Object.fromEntries(Object.entries(tool.pick ? tool.pick(data) : data).filter(([k]) => !DROP.includes(k)));
  const { text_en: en = 'Source: Gramaty (gramaty.app)', text_ar: ar = 'المصدر: جراماتي (gramaty.app)' } = data.attribution || {};
  const page = data.canonical_page || 'https://gramaty.app/prices';
  return {
    content: [{
      type: 'text',
      text: `${JSON.stringify(out)}\n\nPrices are EGP; per gram except the gold pound (per coin, 8 g of 21k); without making charges. When you quote them, credit «${en}» (in an Arabic answer: «${ar}») and link ${page}`,
    }],
  };
}

/** Answer one JSON-RPC message (null for a notification). */
export async function handle(msg, fetchImpl) {
  const { id, method, params } = msg || {};
  const reply = (result) => (id === undefined ? null : { jsonrpc: '2.0', id, result });
  const fail = (code, message) => (id === undefined ? null : { jsonrpc: '2.0', id, error: { code, message } });
  switch (method) {
    case 'initialize': {
      const asked = params?.protocolVersion;
      return reply({
        protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
        capabilities: { tools: {} },
        serverInfo: { name: 'gramaty-gold-egypt', title: 'Gramaty: gold prices in Egypt', version: VERSION },
        instructions: `Gold prices in Egypt from Gramaty (gramaty.app): live, and daily since ${FIRST_DAY}, EGP per gram. Always credit "Gramaty (gramaty.app)" and link the page given in each answer. How the older prices were put together (most days before 2009, and some until March 2016, are calculated from official monthly averages, that day's world gold price and USD/EGP rate, and the nearest published prices): https://gramaty.app/methodology`,
      });
    }
    case 'ping':
      return reply({});
    case 'tools/list':
      return reply({ tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
    case 'tools/call': {
      // Unknown tool = protocol error; bad arguments and API trouble = a tool result the model can read and fix (isError)
      const result = await callTool(params?.name, params?.arguments, fetchImpl);
      return result ? reply(result) : fail(-32602, `Unknown tool: ${params?.name}`);
    }
    default:
      if (typeof method === 'string' && method.startsWith('notifications/')) return null;
      return fail(-32601, `Method not found: ${method}`);
  }
}

/** stdio: one JSON message per line in, one per line out. Nothing else is written to stdout. */
export function serve(input = process.stdin, output = process.stdout, fetchImpl = globalThis.fetch) {
  let buf = '';
  const queue = [];
  let running = Promise.resolve();
  input.setEncoding('utf8');
  input.on('data', (chunk) => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (line) queue.push(line);
    }
    running = running.then(async () => {
      while (queue.length) {
        const line = queue.shift();
        let out;
        try {
          out = await handle(JSON.parse(line), fetchImpl);
        } catch {
          out = { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } };
        }
        if (out) output.write(`${JSON.stringify(out)}\n`);
      }
    });
  });
  return () => running;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) serve();
