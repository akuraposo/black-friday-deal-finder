// Bargain Friday — the deal finder. One page, two hash routes:
//
//   #/            the deal list, with search, filters and sorting
//   #/deal/<id>   one deal, with every fact about it
//
// The list keeps its controls in the page (not in the URL hash), so a screenshot
// of a filtered list shows the filter state. window.__shotReady is false while a
// page renders and true once it is on screen, so a screenshot script knows when
// to capture.

import { CATEGORIES, STORES, deals } from "./deals.js";
import { applyFilters, applySort, SORTS } from "./filters.js";
import { checkedLine, detailPage, listPage, missingPage, percentOff } from "./views.js";

const app = document.getElementById("app");

const state = { query: "", category: "all", store: "all", minOff: 0, sort: "discount" };

function option(value, label, selected) {
  return `<option value="${value}"${selected ? " selected" : ""}>${label}</option>`;
}

function controlsHtml() {
  const cats = CATEGORIES.map((c) => option(c, c, state.category === c)).join("");
  const stores = STORES.map((s) => option(s, s, state.store === s)).join("");
  const sorts = Object.entries(SORTS)
    .map(([k, v]) => option(k, v.label, state.sort === k))
    .join("");
  return `<form class="controls" id="controls" action="#/" onsubmit="return false">
  <div class="field grow">
    <label for="q">Search deals</label>
    <input id="q" type="search" placeholder="Try &ldquo;AirPods&rdquo;, &ldquo;TV&rdquo;, &ldquo;Dyson&rdquo;&hellip;" value="${state.query.replace(/"/g, "&quot;")}">
  </div>
  <div class="field">
    <label for="category">Category</label>
    <select id="category"><option value="all">All categories</option>${cats}</select>
  </div>
  <div class="field">
    <label for="store">Store</label>
    <select id="store"><option value="all">All stores</option>${stores}</select>
  </div>
  <div class="field">
    <label for="minoff">Discount at least</label>
    <select id="minoff">
      ${option("0", "Any discount", state.minOff === 0)}
      ${option("20", "20% off or more", state.minOff === 20)}
      ${option("40", "40% off or more", state.minOff === 40)}
      ${option("50", "50% off or more", state.minOff === 50)}
    </select>
  </div>
  <div class="field">
    <label for="sort">Sort by</label>
    <select id="sort">${sorts}</select>
  </div>
</form>`;
}

function statsHtml() {
  const maxOff = Math.max(...deals.map(percentOff));
  const totalSaved = deals.reduce((sum, d) => sum + (d.was - d.price), 0);
  const lowest = deals.filter((d) => d.verdict === "lowest").length;
  return `<section class="stats" aria-label="Finder at a glance">
  <div class="stat"><b>${deals.length}</b><span>deals checked</span></div>
  <div class="stat"><b>${STORES.length}</b><span>stores</span></div>
  <div class="stat"><b>${maxOff}%</b><span>biggest discount</span></div>
  <div class="stat"><b>${lowest}</b><span>record-low prices</span></div>
</section>
<p class="count-line">All ${deals.length} prices checked ${checkedLine(deals[0].checked)} &middot; total savings if you bought one of each: $${totalSaved.toLocaleString("en-US", { maximumFractionDigits: 0 })}.</p>`;
}

function renderList() {
  const shown = applySort(
    applyFilters(deals, state),
    state.sort,
  );
  app.innerHTML = listPage({ shown, total: deals.length, stats: statsHtml(), controlsHtml: controlsHtml() });
  const q = document.getElementById("q");
  q.addEventListener("input", () => {
    state.query = q.value;
    renderList();
    const again = document.getElementById("q");
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  document.getElementById("category").addEventListener("change", (e) => {
    state.category = e.target.value;
    renderList();
  });
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    renderList();
  });
  document.getElementById("minoff").addEventListener("change", (e) => {
    state.minOff = Number(e.target.value);
    renderList();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderList();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Bargain Friday`;
    const related = found
      ? deals
          .filter((d) => d.category === found.category && d.id !== found.id)
          .sort((a, b) => percentOff(b) - percentOff(a))
          .slice(0, 3)
      : [];
    app.innerHTML = found ? detailPage(found, related) : missingPage();
  } else {
    document.title = "Bargain Friday — Black Friday Deal Finder";
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
