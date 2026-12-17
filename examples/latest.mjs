// Live gold price in Egypt from the Gramaty API (https://gramaty.app/api). Node 18+ or any browser.
const res = await fetch("https://api.gramaty.app/v1/latest.json");
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const d = await res.json();
for (const karat of ["24", "22", "21", "18", "14"]) {
  const { buy, sell } = d.prices[karat];
  console.log(`${karat}k  buy ${buy}  sell ${sell}  EGP/g`);
}
console.log(`checked at ${d.checked_at} - ${d.attribution.text_en}`);
// The same numbers on a page you can link to (comparisons and the archive are there too)
console.log(`page: ${d.canonical_page}`);
