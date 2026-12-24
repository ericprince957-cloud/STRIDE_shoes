# STRIDE Commerce

A premium footwear storefront built with React, TypeScript, Vite and Appwrite.

## Stack
- React 18 + TypeScript + Vite
- Appwrite Cloud (Auth, TablesDB and Storage)
- Tailwind CSS 4
- React Router and Framer Motion

## Appwrite project
- Project ID: `stride-commerce`
- Region: Frankfurt (`fra`)
- Database: `stride_store`
- Tables: `products`, `categories`, `orders`, `store_settings`
- Storage bucket: `product-images`

## Local development
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Run `npm run dev`.

## Production
Set the Appwrite variables from `.env.example` in Vercel. Register the production hostname as a Web platform in Appwrite.

## Security notes
- The Appwrite API key must never be exposed to the browser.
- Public storefront reads are intended for active products and public categories only.
- Admin writes and order creation must be protected by Appwrite permissions or trusted server-side functions.
