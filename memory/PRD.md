# Bagan Chai — PRD

## Original Problem
Premium luxury e-commerce for tea brand "Bagan Chai" (assambaganchai.com). Dark green / gold / glassmorphism aesthetic. All requested pages, shopping features, admin dashboard, marketing features.

## Architecture
- Backend: FastAPI + MongoDB (motor), JWT auth, seeded products/blogs/coupons/admin.
- Frontend: React 19 + Tailwind + Shadcn UI, framer-motion, react-router.
- Integrations: Claude Sonnet 4.6 via Emergent LLM key for AI concierge chat (streaming).

## Personas
- Retail tea buyer (mobile-first).
- Corporate / bulk / distributor / franchise partner.
- Admin (catalog + orders + inquiries + analytics).

## Implemented (v1 — Feb 2026)
- Full luxury landing + 30+ pages (Home, Shop, Product, Cart, Checkout, Track Order, Wishlist, Account, Admin, About/Story/Gardens/Quality/Sustainability, Tea Benefits/Brewing/Recipes, Blog, Corporate/Bulk/Distributor/Dealer/Franchise, Gifts/Subscription, Gallery/Media, Contact, FAQ, Policies, Careers)
- Shop with filter/sort/search, product detail with reviews, brewing, related.
- Cart, Wishlist, Coupon apply, Mock checkout (COD/UPI/Cards/Netbanking/Wallet UI).
- JWT auth (signup/login/me), demo admin.
- Admin dashboard: stats, products CRUD, orders list & status update, inquiries.
- AI chat concierge (streaming Claude Sonnet 4.6).
- WhatsApp floating chat button (click-to-chat).
- Newsletter subscribe.

## Backlog / Next
- Real payment integration (Stripe/Razorpay).
- Real image assets from brand.
- Multi-language, SEO schema, PWA manifest.
- Loyalty & referral engine.
