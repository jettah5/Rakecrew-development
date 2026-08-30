# Rakecrew

Premium cleaning booking platform — Next.js + Stripe + Prisma.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Prisma (SQLite locally; use Neon Postgres on Vercel for production)
- Stripe Checkout (test mode first)
- Resend for transactional email

## Setup

1. Copy env file and fill in keys:

```bash
cp .env.example .env
```

2. Install & initialise the database:

```bash
npm install
npm run db:push
```

3. Run locally:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Admin: [http://localhost:3000/admin](http://localhost:3000/admin)  
Default local password: `rakecrew-admin` (or `ADMIN_PASSWORD` in `.env`).

## Stripe (test mode)

1. Create a Stripe account and get **test** keys.
2. Set `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, and `STRIPE_WEBHOOK_SECRET`.
3. Forward webhooks locally:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

4. Use test card `4242 4242 4242 4242`.

Switching to live mode only requires updating those env vars (no code changes).

## Email

Set `RESEND_API_KEY` and verify a sending domain. Without it, emails are logged to the server console.

Bank details for remaining balances are read from env (`BANK_*`) and included only in confirmation emails — never hardcoded in the public UI.

## Deploy (Vercel)

1. Push this repo and import into Vercel.
2. Add all env vars from `.env.example`.
3. For production DB, create a Neon Postgres database, set `DATABASE_URL`, then change Prisma `provider` in `prisma/schema.prisma` from `sqlite` to `postgresql` and run `npx prisma db push`.
4. Point `rakecrew.com` DNS at Vercel (remove Hostinger parking nameservers / expired DNS).
5. Set Stripe webhook endpoint to `https://rakecrew.com/api/webhooks/stripe` for `checkout.session.completed` and `checkout.session.expired`.

## Legacy site

Previous static HTML lives in `/legacy` for reference.
