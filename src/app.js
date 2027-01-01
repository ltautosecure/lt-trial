import { validatePriceList, formatPrice, filterPriceList } from "./pricelist.js";

const listEl = document.getElementById("price-list");
const statusEl = document.getElementById("status");
const searchEl = document.getElementById("search");
const updatedEl = document.getElementById("updated");

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function render(data, query) {
  const categories = filterPriceList(data.categories, query);
  listEl.replaceChildren();
  statusEl.textContent = categories.length ? "" : `No items match "${query}".`;
  for (const category of categories) {
    const section = el("section", "category");
    section.append(el("h2", "", category.name));
    const table = el("table");
    const body = el("tbody");
    for (const item of category.items) {
      const row = el("tr");
      const nameCell = el("td", "item");
      nameCell.append(el("span", "item-name", item.name));
      if (item.description) nameCell.append(el("span", "item-desc", item.description));
      row.append(nameCell, el("td", "price", formatPrice(item.price, data.currency, data.locale)));
      body.append(row);
    }
    table.append(body);
    section.append(table);
    listEl.append(section);
  }
}

async function main() {
  try {
    const response = await fetch("data/prices.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const errors = validatePriceList(data);
    if (errors.length) throw new Error(errors.join(" "));
    if (data.updated) updatedEl.textContent = `Prices updated ${data.updated}`;
    render(data, "");
    searchEl.addEventListener("input", () => render(data, searchEl.value));
  } catch (error) {
    statusEl.textContent = `Could not load the price list: ${error.message}`;
  }
}

main();
