# ReachEarn — Production Phase 1
Next.js 15 + TypeScript + Prisma + Supabase PostgreSQL. Target: Vercel.
## Local setup
1. npm install
2. Copy .env.example to .env and fill Supabase DATABASE_URL + DIRECT_URL
3. npx prisma db push
4. npm run dev
## Deploy
1. Create GitHub repo `reachearn` under github.com/deekongs and push this project
2. Import repo in Vercel; add env vars from .env.example (PAYMENTS_ENABLED=false)
3. Deploy; use the free *.vercel.app URL until domain purchase
## Phase 1 scope
Public site, RBAC roles, member profile, progressive verification (contact/identity/₦1,000 fee), advertiser application + admin approval, notifications, audit logs.
## Security rules
Never store full government ID numbers (last 4 only). Never enable live payments/payouts until Paystack/Flutterwave marketplace approval is confirmed. All admin actions must write AuditLog in the same transaction.
## Next milestones
Auth.js email verification, profile/application forms wired to API routes, admin queues, tests (Vitest + Playwright).
