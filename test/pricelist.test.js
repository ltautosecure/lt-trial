import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validatePriceList, formatPrice, filterPriceList } from "../src/pricelist.js";

const sample = {
  currency: "MYR",
  categories: [
    { name: "Alarms", items: [{ name: "Basic alarm", description: "Two remotes", price: 150 }] },
    { name: "Tracking", items: [{ name: "GPS tracker", price: 320.5 }, { name: "Custom", price: null }] },
  ],
};

test("the shipped data/prices.json is valid", async () => {
  const data = JSON.parse(await readFile(new URL("../data/prices.json", import.meta.url), "utf8"));
  assert.deepEqual(validatePriceList(data), []);
});

test("validatePriceList accepts a good list", () => {
  assert.deepEqual(validatePriceList(sample), []);
});

test("validatePriceList reports bad currency, names and prices", () => {
  const errors = validatePriceList({
    currency: "ringgit",
    categories: [{ name: "", items: [{ name: "x", price: -1 }, { price: "10" }] }],
  });
  assert.equal(errors.length, 5);
  assert.match(errors[0], /currency/);
});

test("validatePriceList rejects missing categories", () => {
  assert.deepEqual(validatePriceList({ currency: "MYR", categories: [] }), ["categories must be a non-empty list."]);
  assert.deepEqual(validatePriceList(null), ["Price list must be an object."]);
});

test("formatPrice formats currency and handles price on request", () => {
  assert.equal(formatPrice(1234.5, "USD", "en-US"), "$1,234.50");
  assert.match(formatPrice(150, "MYR", "en-MY"), /RM\s?150\.00/);
  assert.equal(formatPrice(null, "MYR"), "Price on request");
});

test("filterPriceList with empty query returns everything", () => {
  assert.equal(filterPriceList(sample.categories, "  "), sample.categories);
});

test("filterPriceList matches item names and descriptions, case-insensitive", () => {
  assert.deepEqual(filterPriceList(sample.categories, "gps").map((c) => c.items.map((i) => i.name)), [["GPS tracker"]]);
  assert.deepEqual(filterPriceList(sample.categories, "REMOTES")[0].items[0].name, "Basic alarm");
});

test("filterPriceList keeps a whole category when its name matches", () => {
  const result = filterPriceList(sample.categories, "tracking");
  assert.equal(result.length, 1);
  assert.equal(result[0].items.length, 2);
});

test("filterPriceList returns nothing when no match", () => {
  assert.deepEqual(filterPriceList(sample.categories, "zzz"), []);
});
