# Dartrint instrument shop

A bilingual instrument-shop starter built with React, TypeScript, Vite, Node.js, Express, and SQLite. Products and prices are sample content and must be replaced before selling.

## Run locally

```powershell
cd storefront
npm install
Copy-Item .env.example .env
# Replace OWNER_PASSWORD in .env with a private password (12+ characters).
npm run dev:api
```

In another terminal:

```powershell
cd storefront
npm run dev
```

Open the Vite URL shown in the terminal. The development server proxies `/api` requests to the Node API on port 3001. Use the language switch to move between Vietnamese and English.

## Included flows

- Browse and search the sample instruments; use the product details, cart, and showroom pages.
- Register a shopper account or sign in. Accounts and sessions are stored by the API; passwords are hashed with Node.js `scrypt`.
- Manage products as the configured shop owner. Catalog and orders persist in SQLite at `DATABASE_PATH`.
- Place an order that is saved as `payment_setup_required`. It does not collect payment or confirm delivery; a payment provider and merchant account are not configured.
- The cart and language preference persist in the current browser.

The first owner account is configured using `OWNER_EMAIL` and `OWNER_PASSWORD` in `.env`. Public account registration only creates shopper accounts. Keep `.env` private and use HTTPS in production; the session cookie is marked `Secure` when `NODE_ENV=production`.

## Production

```powershell
npm run build
$env:NODE_ENV = "production"
npm start
```

The API serves the compiled storefront on the configured `PORT`. SQLite and this software have no per-seat or hosted-service subscription, but the machine, domain, backups, and any payment provider may have costs. Back up the database file and keep it outside version control.

Before accepting real orders, replace the sample catalog and prices, configure a supported payment provider and merchant account, add real showroom/contact details, and publish the required business, privacy, shipping, returns, and tax information.

Product photo and font sources are recorded in [ASSET-PROVENANCE.md](./ASSET-PROVENANCE.md).

## Checks

```powershell
npm run lint
npm test
npm run build
```
