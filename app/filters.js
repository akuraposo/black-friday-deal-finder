// Filtering and sorting for the deal list. Pure functions over the deal data, so
// the list page and the tests (if any) share one definition of "matches".

import { percentOff, saved } from "./views.js";

export function applyFilters(deals, { query, category, store, minOff }) {
  const q = query.trim().toLowerCase();
  return deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().includes(q)) return false;
    if (category !== "all" && d.category !== category) return false;
    if (store !== "all" && d.store !== store) return false;
    if (minOff > 0 && percentOff(d) < minOff) return false;
    return true;
  });
}

export const SORTS = {
  discount: { label: "Biggest discount first", fn: (a, b) => percentOff(b) - percentOff(a) },
  saving: { label: "Biggest saving ($) first", fn: (a, b) => saved(b) - saved(a) },
  priceLow: { label: "Lowest price first", fn: (a, b) => a.price - b.price },
  priceHigh: { label: "Highest price first", fn: (a, b) => b.price - a.price },
  name: { label: "Name A–Z", fn: (a, b) => a.title.localeCompare(b.title) },
};

export function applySort(list, sortKey) {
  const sort = SORTS[sortKey] ?? SORTS.discount;
  return [...list].sort(sort.fn);
}
