#!/usr/bin/env node
// Gramaty gold prices for AI assistants: a local MCP server (stdio), no dependencies, Node 18+.
//
// It runs on your own machine and reads the free public API (https://api.gramaty.app), so it needs no key.
// Claude Desktop, Claude Code, Cursor and other MCP clients: see mcp/README.md.
//
// Every answer carries the source line and the Gramaty page for the same numbers (CC BY 4.0 asks for the credit).

import { pathToFileURL } from 'node:url';

const API = (process.env.GRAMATY_API_BASE || 'https://api.gramaty.app/v1').replace(/\/$/, '');
const VERSION = '1.0.0';
const PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const UA = `gramaty-mcp/${VERSION} (+https://github.com/gramatyapp/egypt-gold-price-api)`;
// Boilerplate that every file repeats; the answer keeps the numbers, the dates, the source and the page.
const DROP = ['definitions', 'license', 'publisher', 'methodology', 'docs', 'api_version', 'links', 'url_templates', 'more_on_gramaty'];

const DATE = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description: 'A Cairo date, YYYY-MM-DD (the archive starts 2016-03-03)' };
const YEAR = { type: 'integer', minimum: 2016, maximum: 2100, description: 'Year, e.g. 2025' };
const MONTH = { type: 'integer', minimum: 1, maximum: 12, description: 'Month 1-12' };

export const TOOLS = [
  {
    name: 'gold_price_now',
    description: 'Live gold price in Egypt now: EGP per gram for 24k, 22k, 21k, 18k, 14k and the gold pound (per coin), buy and sell, with the time it was last checked. "buy" is what a customer pays a shop; "sell" is what a shop pays.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    url: () => `${API}/latest.json`,
  },
  {
    name: 'gold_price_on_day',
    description: 'Gold price in Egypt on one past day: open, high, low and close (buy) and the sell price at close, for every karat and the gold pound, and the change from the previous day.',
    inputSchema: { type: 'object', properties: { date: DATE }, required: ['date'], additionalProperties: false },
    url: ({ date }) => `${API}/archive/${date.replaceAll('-', '/')}.json`,
  },
  {
    name: 'gold_price_month',
    description: 'Gold prices in Egypt for one month: the month\'s open, high, low and close per karat, and every day of the month.',
    inputSchema: { type: 'object', properties: { year: YEAR, month: MONTH }, required: ['year', 'month'], additionalProperties: false },
    url: ({ year, month }) => `${API}/archive/${year}/${String(month).padStart(2, '0')}.json`,
  },
  {
    name: 'gold_price_year',
    description: 'Gold prices in Egypt for one year (2016 onwards): the year\'s open, high, low and close per karat, and each month.',
    inputSchema: { type: 'object', properties: { year: YEAR }, required: ['year'], additionalProperties: false },
    url: ({ year }) => `${API}/archive/${year}.json`,
  },
];

function check(tool, args) {
  const a = args && typeof args === 'object' ? args : {};
  const { properties = {}, required = [] } = tool.inputSchema;
  for (const k of required) if (a[k] === undefined) return `missing "${k}"`;
  for (const [k, v] of Object.entries(a)) {
    const p = properties[k];
    if (!p) return `unknown argument "${k}"`;
    if (p.type === 'string' && (typeof v !== 'string' || !new RegExp(p.pattern).test(v))) return `"${k}" must look like YYYY-MM-DD`;
    if (p.type === 'integer' && (!Number.isInteger(v) || v < p.minimum || v > p.maximum)) return `"${k}" must be a whole number ${p.minimum}-${p.maximum}`;
  }
  return null;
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
  if (res.status === 404 || res.status === 403) {
    return { isError: true, content: [{ type: 'text', text: `No Gramaty file for that period (${url}). The archive has every day from 2016-03-03 to yesterday (a day with no trading carries the last close), so only a date before 2016-03-03, today or a future date has no file. Index: ${API}/archive/index.json` }] };
  }
  if (!res.ok) return { isError: true, content: [{ type: 'text', text: `Gramaty API answered HTTP ${res.status} for ${url}` }] };
  const data = await res.json();
  const out = Object.fromEntries(Object.entries(data).filter(([k]) => !DROP.includes(k)));
  const credit = data.attribution?.text_en || 'Source: Gramaty (gramaty.app)';
  const page = data.canonical_page || 'https://gramaty.app/prices';
  return {
    content: [{
      type: 'text',
      text: `${JSON.stringify(out)}\n\nPrices are EGP; per gram except the gold pound (per coin, 8 g of 21k); without making charges. When you quote them, credit: ${credit} and link ${page}`,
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
        instructions: 'Gold prices in Egypt from Gramaty (gramaty.app): live and daily since 2016-03-03, EGP per gram. Always credit "Gramaty (gramaty.app)" and link the page given in each answer.',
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
