# ChillguyBD — Effortless Premium Storefront (prototype)

A fast, mobile-first storefront prototype for **ChillguyBD** — a Bangladesh D2C
store for home, kitchen & lifestyle gadgets. Built to break the "cheap COD shop"
pattern: calm, spacious, premium, COD-first, and optimised for Meta-ad mobile traffic.

> Status: front-end prototype (static HTML/CSS/JS). No build step, no dependencies.
> Designed to be portable to WordPress + WooCommerce later.

## Pages

| File | Role |
|------|------|
| `index.html` | Homepage **as an ad landing page** — hero, bento grid, trust strip, best-sellers, dark feature block, social proof, story teaser |
| `shop.html` | Collection grid with category chips + sort |
| `product.html` | Conversion engine — gallery, above-fold **Order Now · COD**, trust row, benefits, photo reviews, FAQ accordion, **sticky mobile buy bar** |
| `checkout.html` | Minimal one-page, **COD-first** checkout (name, phone, address, zone) |
| `about.html` | Calm brand story + real contact (WhatsApp/phone/email) + Bangla FAQ |

## Design system (`assets/css/styles.css`)

- **Base** Bone `#F6F4EF` · **Ink** Charcoal `#18181B` · **Accent (one only)** Clay `#C45A3B`
- **Support** Soft grey `#E7E3DB` · **Dark section** `#16161A` · **Success/sage** `#5B8C6E`
- **Type** Fraunces (display serif) + Inter (body), 2–3 weights, `display=swap`
- Restrained 8–12px corners, soft low-contrast shadows, 48px+ tap targets
- Mobile-first CSS; breakpoints scale **up** at 600 / 860 / 1024px
- Subtle micro-interactions only (scroll reveal, add-to-cart toast) — `prefers-reduced-motion` respected

## Interactions (`assets/js/main.js`)

Vanilla JS, no libraries: localStorage cart + count badge, add-to-cart toast,
quantity stepper, variant + payment selectors, scroll reveal, sticky buy bar
(shows once the main CTA scrolls away), mobile menu, gallery thumbnails.

## Performance notes (brief target: <2.5s LCP on 4G)

- **No image files** — product art is hand-drawn inline **SVG line-art** (`assets/img/*.svg`), tiny and crisp.
- One CSS + one JS file, `defer`-loaded. Below-fold images `loading="lazy"`; hero `fetchpriority="high"`.
- Fonts via Google Fonts with `preconnect` + `display=swap` and a strong system fallback stack. **To self-host** (recommended for production) drop woff2 files in `assets/fonts/` and swap the `<link>` for an `@font-face` block.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Porting to WordPress + WooCommerce

This is the storefront design/markup. To go live on `quietfold.shop` (or a
ChillguyBD domain), the WordPress connector needs WooCommerce support enabled,
then: map these sections to a block theme / FSE templates, the design tokens to
theme.json, and the product cards to WooCommerce product loops. Checkout maps to
a COD-first WooCommerce checkout with minimal fields.

## Placeholders to replace before launch

- Real product photography (the #1 premium signal) → swap the SVG `<img>` sources
- WhatsApp number `8801000000000`, email, and address
- Real prices, product copy, and review content
