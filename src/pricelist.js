// Pure price list logic, shared by the browser page and the tests.

export function validatePriceList(data) {
  const errors = [];
  if (!data || typeof data !== "object") return ["Price list must be an object."];
  if (typeof data.currency !== "string" || !/^[A-Z]{3}$/.test(data.currency)) {
    errors.push("currency must be a 3-letter ISO code, such as MYR.");
  }
  if (!Array.isArray(data.categories) || data.categories.length === 0) {
    errors.push("categories must be a non-empty list.");
    return errors;
  }
  data.categories.forEach((category, c) => {
    if (!category || typeof category.name !== "string" || !category.name.trim()) {
      errors.push(`categories[${c}] needs a name.`);
    }
    if (!Array.isArray(category?.items)) {
      errors.push(`categories[${c}].items must be a list.`);
      return;
    }
    category.items.forEach((item, i) => {
      const where = `categories[${c}].items[${i}]`;
      if (!item || typeof item.name !== "string" || !item.name.trim()) {
        errors.push(`${where} needs a name.`);
      }
      const price = item?.price;
      const priceOk = price === null || (typeof price === "number" && Number.isFinite(price) && price >= 0);
      if (!priceOk) errors.push(`${where}.price must be a number of 0 or more, or null for "on request".`);
    });
  });
  return errors;
}

export function formatPrice(price, currency, locale = "en") {
  if (price === null || price === undefined) return "Price on request";
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(price);
}

export function filterPriceList(categories, query) {
  const needle = (query ?? "").trim().toLowerCase();
  if (!needle) return categories;
  return categories
    .map((category) => {
      if (category.name.toLowerCase().includes(needle)) return category;
      const items = category.items.filter((item) =>
        `${item.name} ${item.description ?? ""}`.toLowerCase().includes(needle),
      );
      return { ...category, items };
    })
    .filter((category) => category.items.length > 0);
}
