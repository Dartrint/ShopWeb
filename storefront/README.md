# Dartrint instrument shop

A bilingual instrument-shop starter built with React, TypeScript, and Vite. It supports a self-hosted Node.js/Express/SQLite backend and a Cloudflare Workers/D1 deployment. Products and prices are sample content and must be replaced before selling.

**Live storefront:** [shopweb.nhattubut.workers.dev](https://shopweb.nhattubut.workers.dev/)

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

## Run the Cloudflare stack locally

This mode runs the storefront and Worker API together, using a local D1 database:

```powershell
cd storefront
Copy-Item .dev.vars.example .dev.vars
# Replace both placeholder values in .dev.vars with local-only secrets.
npm run db:migrate:local
npm run dev:worker
```

Open the URL printed by Wrangler. Local D1 data is stored under `.wrangler/`; `.dev.vars` is private and must not be committed. This mode does not require Cloudflare login.

## Deploy a public Cloudflare storefront

The Worker serves both the frontend and `/api` from the same origin. Before deployment, set `OWNER_EMAIL` in `wrangler.jsonc` to the shop owner's address, then authenticate Wrangler and bootstrap the Worker and D1 database:

```powershell
cd storefront
npx wrangler login
npm run deploy:cloudflare
```

After the first deployment, set the required production secrets using Wrangler's interactive prompts:

```powershell
npx wrangler secret put AUTH_PEPPER
npx wrangler secret put OWNER_PASSWORD
```

Use a unique random `AUTH_PEPPER` of at least 32 characters and a strong owner password of at least 12 characters. Do not put secret values in commands, source files, or `wrangler.jsonc`. The Worker is not ready for account or owner authentication until both secrets are configured. Wrangler prints the public `workers.dev` URL after deployment; it is tied to the Cloudflare account and is not a localhost address.

`npm run deploy:cloudflare` builds the frontend and Worker, deploys them, and applies pending remote D1 migrations. Cloudflare's free plan has usage quotas and may change; it is not an unlimited or guaranteed permanently free hosting commitment. Review current Workers and D1 limits before using the shop for real traffic.

## Included flows

- Browse and search the sample instruments; use the product details, cart, and showroom pages.
- Register a shopper account or sign in. The Node API uses `scrypt`; the Worker flow derives a password proof in the browser and stores a server-keyed proof.
- Change passwords from account settings. The current password is verified, the active session is retained, and other sessions are revoked.
- Manage products as the configured shop owner. The Node backend stores catalog and orders in SQLite at `DATABASE_PATH`; Cloudflare deployments use D1.
- Place an order that is saved as `payment_setup_required`. It does not collect payment or confirm delivery; a payment provider and merchant account are not configured.
- The cart and language preference persist in the current browser.

In Node mode, configure the first owner account with `OWNER_EMAIL` and `OWNER_PASSWORD` in `.env`. In Cloudflare mode, set `OWNER_EMAIL` in `wrangler.jsonc` and configure the owner password with the `OWNER_PASSWORD` Worker secret. Public account registration only creates shopper accounts. Keep credentials private and use HTTPS in production; the Node session cookie is marked `Secure` when `NODE_ENV=production`.

## Self-hosted Node.js production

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
