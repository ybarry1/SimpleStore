# Simple Shop

A lightweight ecommerce front‑end built with HTML, CSS, and vanilla JavaScript.

## Features
- Product grid with search, category filter, and price range
- Add to cart, increment/decrement, remove
- Cart drawer with subtotal, tax, and total
- LocalStorage persistence (cart and filters)
- Responsive layout
- Mock checkout form with basic validation

## Run
Just open `index.html` in your browser. No build step required.

If double‑clicking on Windows opens in Edge/Chrome with blocked dialogs, use a local server:

```bash
# Python
python -m http.server 3000
# or Node
npx serve -l 3000
```
Then visit http://localhost:3000

## Customize
- Edit products in `script.js` (`PRODUCTS` array)
- Tweak colors in `styles.css` `:root` variables

## Notes
- Payments are mocked; do not enter real card info.

