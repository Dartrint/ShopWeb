# Product

<!-- impeccable:product-schema 1 -->

## Platform

Web storefront for desktop and mobile browsers.

## Stack

- Frontend: React, TypeScript, and Vite.
- Backend: Node.js and Express.
- Persistence: SQLite, stored on the shop's own server.
- Payments: no provider is configured; orders remain pending payment setup.

## Users

- The shop owner signs in to publish products and review incoming order requests.
- Shoppers discover instruments, manage a cart, create an account, and submit an order request.
- Visitors can explore the online showroom and sample guitar lessons.

## Product Purpose

Dartrint is an individually managed shop for musical instruments and audio equipment, presented as a bilingual, editorial showroom.

## Positioning

A single-owner instrument shop rather than a multi-vendor marketplace.

## Operating Context

The owner configures an account in the private environment file, signs in to maintain the catalog, and reviews orders. Shoppers browse from desktop or mobile; product photos and item details should remain prominent while the bag and order state stay clear.

## Capabilities and Constraints

- Browse, search, and filter instruments by family; view details; add items to a cart.
- Create shopper accounts and sign in using server-backed sessions.
- Manage product details and visibility through a protected owner interface.
- Persist catalog, accounts, order requests, and lesson interest in SQLite.
- Create orders only in `payment_setup_required` state until a supported payment provider and merchant account are configured. Do not collect card data or claim that an order was paid or will ship.
- Clearly mark sample products, stock, and prices as illustrative until the owner supplies verified catalog information.
- Do not invent a physical showroom address, business contact, customer proof, or commercial claims.
- Node.js, Express, SQLite, and the frontend dependencies are open-source; self-hosting avoids a recurring platform subscription, but hardware, domain, backups, and payment services can cost money.

## Evidence on Hand

- The owner selected the Dartrint name and the existing Orange Edition direction.
- The target market is Vietnam; a payment provider has not been selected.
- Local sample images and their licenses are documented in `storefront/ASSET-PROVENANCE.md`.
- No verified product catalog, physical showroom address, business policies, or payment credentials have been provided.

## Product Principles

- Make instruments easy to discover and compare.
- Keep the owner's catalog workflow simple and protected.
- Keep order and payment states honest and understandable.
- Collect only the details needed for an order request; do not collect payment-card data.
- Replace every sample product, price, contact detail, and policy with verified business information before launch.
