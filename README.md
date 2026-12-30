# Systemagic Printers — B2B Corporate Merchandise Website

Complete React + TypeScript + Tailwind CSS storefront for **Systemagic Printers Pvt. Ltd., Pune**, built on the supplied design reference.

## Run

```bash
npm install
npm run dev      # http://127.0.0.1:5173  (Vite dev middleware + quote API)
npm run build    # type-check + production build into dist/
npm start        # http://127.0.0.1:4173  (serves dist/ + quote API)
```

## Pages

| Route | Page |
| --- | --- |
| `/` | Home — split hero, trust stats, Featured Products (17 products, tabs + search), capabilities teaser, client strip, CTA |
| `/catalogue` | Complete catalogue, grouped by category, with search, category filter and sort |
| `/catalogue/:slug` | Product detail — gallery + zoom, variants, MOQ quantity, artwork upload, Add to Quote Bag, specs, FAQs, related products |
| `/quote-bag` | Quote Bag — quantities, variants, indicative subtotal, Request Final Quote |
| `/quote` | Three-step custom quotation form with order summary and artwork upload |
| `/capabilities` | Six printing methods, production, quality control, all 30 printing services |
| `/clients` | Client logos, sectors, reviews and projects |
| `/faq` | Accordion FAQ |
| `/about`, `/gallery`, `/blog`, `/blog/:slug`, `/contact` | Company pages |
| `/privacy-policy`, `/terms`, `/shipping`, `/cancellation-refund` | Policies |

## Data sources

* Product names, verified prices, MOQs, specifications, colours, printing methods and images: **systemagicprinters.com** product pages and the supplied design reference / workbook figures.
* Company details, offices, reviews, client logos, blog content, terms and privacy text: **systemagicprinters.com**.
* Only products with a published price and MOQ show an indicative price and **Add MOQ** button. Other products show **Price on request** and use **Request Quote** (editable quantity on the quote form). Nothing is invented.

## Quote desk (real backend)

`server/index.mjs` (Express + Multer):

* `POST /api/quotes` — accepts `payload` JSON plus up to 5 artwork files (AI, CDR, EPS, PDF, SVG, PNG, JPG, WEBP, ZIP · 15 MB each). Validates fields, stores artwork privately in `server/artwork/` (never in `public/`), saves the request in `server/data/quotes/<reference>.json` and emails it (with artwork attached) to `MAIL_TO`. Returns a real reference such as `SMP-2026-7346`.
* `POST /api/contact` — stores general messages in `server/data/messages/` and emails them to `MAIL_TO`.
* `GET /api/health` — health check.

Environment variables (see `.env.example`): `PORT`, `ARTWORK_DIR`, `QUOTE_DATA_DIR`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_TO`, `MAIL_FROM`. Put them in a `.env` file in the project root. The server loads `.env` automatically.

### Email setup (Gmail)

1. Sign in to the Gmail account that owns `smpsales09@gmail.com`.
2. Turn on 2-Step Verification.
3. Create an App Password (Google Account → Security → App passwords).
4. Put the 16-character password in `.env` as `SMTP_PASS` (no spaces). Set `SMTP_USER` and `MAIL_FROM` to the Gmail address.
5. Restart the server. New quotes and messages are emailed with the sender as reply-to.

If `SMTP_USER`/`SMTP_PASS` are empty, leads are still saved as files but no email is sent.

## Notes

* Old static prototype files are kept in `legacy/` (not part of the build).
* Generated studio product/hero imagery is in `public/images/products/` and `public/images/hero/`; factory photos, client logos and gallery photos are the company's own published images.
* Indicative prices are exclusive of GST. Final pricing, MOQ and delivery are confirmed by the sales desk in the written quotation.
