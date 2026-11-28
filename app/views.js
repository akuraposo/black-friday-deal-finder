// HTML for the deal list and the deal detail page. Every value from the data is
// escaped before it goes into the page, so a deal title can never break the markup.

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

export const VERDICT_LABEL = {
  lowest: "Lowest price on record",
  strong: "Strong deal",
  good: "Good deal",
  modest: "Modest saving",
};

export const checkedLine = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

export function dealCard(d) {
  return `<li class="deal-card">
  <div class="deal-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="price-row"><span class="price">${usd(d.price)}</span><span class="was"><s>${usd(d.was)}</s></span><span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <span class="verdict ${escape(d.verdict)}">${escape(VERDICT_LABEL[d.verdict] ?? "Deal")}</span>
  <p class="verdict-note">${escape(d.note)}</p>
  <p class="meta">Checked ${checkedLine(d.checked)} &middot; ${escape(d.source)}</p>
  <a class="shop-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &nearr;</a>
</li>`;
}

export function dealRows(list) {
  if (list.length === 0) {
    return `<li class="empty"><strong>No deal matches.</strong><br>Try a different search word, or clear a filter.</li>`;
  }
  return list.map(dealCard).join("");
}

export function bestStrip(list) {
  const top = [...list].sort((a, b) => percentOff(b) - percentOff(a)).slice(0, 3);
  const items = top
    .map(
      (d) =>
        `<li><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a> — <b>${usd(d.price)}</b> at ${escape(d.store)}, ${percentOff(d)}% off (was ${usd(d.was)})</li>`,
    )
    .join("");
  return `<section class="best-strip" aria-label="Best deals right now">
  <h2>Best deals right now</h2>
  <p>Sorted by discount. The verdict on each deal is on its card.</p>
  <ol>${items}</ol>
</section>`;
}

export function listPage({ shown, total, stats, controlsHtml }) {
  return `${stats}
${controlsHtml}
<p class="count-line">Showing <b>${shown.length}</b> of <b>${total}</b> deals</p>
<ul class="deals">${dealRows(shown)}</ul>
${shown.length > 0 ? bestStrip(shown) : ""}`;
}

export function detailPage(d, related = []) {
  const relatedHtml =
    related.length === 0
      ? ""
      : `<aside class="related" aria-label="More deals in this category">
  <h2>More ${escape(d.category)} deals</h2>
  <ul>${related
    .map(
      (r) =>
        `<li><a href="#/deal/${encodeURIComponent(r.id)}">${escape(r.title)}</a><br><b>${usd(r.price)}</b> <s>${usd(r.was)}</s> · ${percentOff(r)}% off at ${escape(r.store)}</li>`,
    )
    .join("")}</ul>
</aside>`;
  return `<div class="detail">
<p><a class="back" href="#/">&larr; All deals</a></p>
<div class="detail-wrap">
<article class="detail-card">
  <div class="deal-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price-row"><span class="price">${usd(d.price)}</span><span class="was"><s>${usd(d.was)}</s></span><span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))} off the usual ${usd(d.was)}</p>
  <span class="verdict ${escape(d.verdict)}">${escape(VERDICT_LABEL[d.verdict] ?? "Deal")}</span>
  <table class="facts">
    <tr><th>Store</th><td>${escape(d.store)}</td></tr>
    <tr><th>Category</th><td>${escape(d.category)}</td></tr>
    <tr><th>Sale price</th><td>${usd(d.price)}</td></tr>
    <tr><th>Usual price</th><td>${usd(d.was)}</td></tr>
    <tr><th>Discount</th><td>${percentOff(d)}% off — you save ${usd(saved(d))}</td></tr>
    <tr><th>Checked</th><td>${checkedLine(d.checked)}</td></tr>
    <tr><th>Price read in</th><td>${escape(d.source)}</td></tr>
    ${d.alsoAt ? `<tr><th>Also at</th><td>${escape(d.alsoAt)}</td></tr>` : ""}
  </table>
  <p class="detail-note"><strong>Is it really a deal?</strong> ${escape(d.note)}</p>
  <p><a class="shop-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &nearr;</a></p>
  <p class="also">Prices change and stock runs out — confirm the price on the store page before you buy.</p>
</article>
${relatedHtml}
</div>
</div>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
