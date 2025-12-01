# Database seed script

This folder holds the PostgreSQL seed utility that populates the ecommerce schema with fake data for local development.

## Requirements
- PostgreSQL running and accessible via the `DATABASE_URL` environment variable (defaults to the local example in `seed.ts`).
- Node.js dependencies installed (`npm install` in the repository root).

## Usage
From the repository root, run:

```bash
npx ts-node database/seed.ts
```

The script inserts users, categories, products, addresses, shared carts with participants, and orders. Uncomment the optional `TRUNCATE` statements if you want a clean slate before seeding again.
