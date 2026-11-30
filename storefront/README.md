# Nếp Studio sample shop

A bilingual personal-shop prototype built with React, TypeScript, and Vite. All products and prices are sample content.

## Run locally

```powershell
cd storefront
npm install
npm run dev
```

Use the language switch in the header to move between Vietnamese and English.

## Included flows

- Browse, search, and filter the sample catalog.
- Open product details, add products to the bag, and change quantities.
- Complete a sample checkout. It does not collect payment or create a real shipment.
- Use the demo account form and the demo product manager to add, edit, publish, and remove products.
- Product and cart changes persist in the current browser using local storage.

The demo account is not an authentication system. Do not enter real passwords or customer information. Real authentication, server-side catalog storage, order processing, payment, and deployment configuration still need to be supplied before production use.

Product photo and font sources are recorded in [ASSET-PROVENANCE.md](./ASSET-PROVENANCE.md).

## Checks

```powershell
npm run lint
npm run build
```
