/**
 * Gold prices in Egypt in Google Sheets, from the free Gramaty API (https://gramaty.app/api).
 *
 * Setup: Extensions → Apps Script → paste this file → Save. Then in any cell:
 *   =GRAMATY("21")                 live 21k buy price (EGP per gram)
 *   =GRAMATY("21", "sell")         live 21k sell price
 *   =GRAMATY("gold_pound")         live gold pound (per coin)
 *   =GRAMATY_DAY("2026-12-14", "21")            that day's 21k close (buy)
 *   =GRAMATY_DAY("2026-12-14", "21", "close_sell")
 *   =GRAMATY_YEARS()               every year since 1996 as a table: open, high, low and close of 21k
 *
 * Results are cached (the live price for 60 seconds, finished days for 6 hours), so the sheet does not call the API
 * on every recalculation. Data license CC BY 4.0: put «Source: Gramaty (gramaty.app)» next to the numbers.
 */
var GRAMATY_API = 'https://api.gramaty.app/v1';
var GRAMATY_KEYS = ['24', '22', '21', '18', '14', 'gold_pound'];

function gramatyJson_(url, seconds) {
  var cache = CacheService.getScriptCache();
  var hit = cache.get(url);
  if (hit) return JSON.parse(hit);
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { 'User-Agent': 'gramaty-sheets/1.0' } });
  if (res.getResponseCode() !== 200) throw new Error('Gramaty API: HTTP ' + res.getResponseCode() + ' for ' + url);
  var text = res.getContentText();
  // A wrong address (month 13, a day that never existed) leads to the API's text guide, not to a JSON file
  if (text.charAt(0) !== '{') throw new Error('Gramaty API: there is no such file: ' + url);
  if (text.length < 90000) cache.put(url, text, seconds);
  return JSON.parse(text);
}

function gramatyKey_(karat) {
  var key = String(karat === undefined || karat === '' ? '21' : karat).trim();
  if (key === 'pound') key = 'gold_pound';
  if (GRAMATY_KEYS.indexOf(key) < 0) throw new Error('karat must be one of ' + GRAMATY_KEYS.join(', '));
  return key;
}

/**
 * The live gold price in Egypt (EGP per gram; the gold pound per coin).
 * @param {string} karat 24, 22, 21, 18, 14 or gold_pound
 * @param {string} side "buy" (default, what the customer pays) or "sell" (what the shop pays)
 * @return {number}
 * @customfunction
 */
function GRAMATY(karat, side) {
  var d = gramatyJson_(GRAMATY_API + '/latest.json', 60);
  return d.prices[gramatyKey_(karat)][side === 'sell' ? 'sell' : 'buy'];
}

/**
 * A day's price from the archive (since 1996-01-01).
 * @param {string|Date} date "YYYY-MM-DD" or a date cell
 * @param {string} karat 24, 22, 21, 18, 14 or gold_pound
 * @param {string} field close (default), open, high, low or close_sell
 * @return {number}
 * @customfunction
 */
function GRAMATY_DAY(date, karat, field) {
  var day = date instanceof Date ? Utilities.formatDate(date, 'Africa/Cairo', 'yyyy-MM-dd') : String(date).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('date must be YYYY-MM-DD');
  var f = field || 'close';
  if (['open', 'high', 'low', 'close', 'close_sell'].indexOf(f) < 0) throw new Error('field must be open, high, low, close or close_sell');
  var d = gramatyJson_(GRAMATY_API + '/archive/' + day.replace(/-/g, '/') + '.json', 21600);
  return d.prices[gramatyKey_(karat)][f];
}

/**
 * Every year since 1996, one row each: year, open, high, low, close (21k, EGP per gram). The running year goes up to yesterday.
 * @return {Array<Array<any>>}
 * @customfunction
 */
function GRAMATY_YEARS() {
  var d = gramatyJson_(GRAMATY_API + '/archive/index.json', 600);
  return [['Year', 'Open', 'High', 'Low', 'Close']].concat(d.years.map(function (y) {
    var p = y.prices_21k;
    return [y.year, p.open, p.high, p.low, p.close];
  }));
}
