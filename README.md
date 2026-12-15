# lt-trial

A simple, searchable price list web page. No build step and no dependencies.

## Edit prices

All prices live in [`data/prices.json`](data/prices.json):

- `currency`: 3-letter ISO code, such as `MYR`.
- `locale`: number formatting locale, such as `en-MY`.
- `updated`: date shown at the top of the page.
- `categories[].items[]`: each item has a `name`, an optional `description`, and a `price` (a number, or `null` for "Price on request").

The current entries are placeholders.

## Run locally

The page loads the JSON with `fetch`, so serve the folder over HTTP rather than opening the file directly:

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

## Test

Requires Node.js 18 or later.

```sh
npm test
```

The tests check the formatting and search logic and that `data/prices.json` is valid.
