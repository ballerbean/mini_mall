# Mini Mall

A micro e-commerce project built with Next.js 16. Features product browsing, search & filters, user auth, shopping cart, membership discounts, checkout, admin dashboard, and user profile.

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | TailwindCSS 4 |
| Database | SQLite + Prisma 5 |
| Auth | Custom Cookie Session (HMAC-SHA256) |
| Validation | Zod |

## Features

### Storefront

- Product browsing: homepage grid, detail page, debounced search, category filter, pagination
- User auth: email registration/login, persistent session, rate limiting (5 attempts/15 min)
- Shopping cart: add to cart (with quantity selector), update quantity, remove, lazy creation
- Membership discounts: auto-tiered based on total spending; 5%/8%/10% off for tiers 1-3
- Checkout: transactional atomicity — freeze discounted prices, deduct stock, clear cart
- Orders: order list + detail, simulated payment

### Admin (/admin)

- Dashboard: product/order/user/revenue stats
- Product management: CRUD + category filter + thumbnails + pagination
- Order management: list + status transitions (PENDING→PAID→SHIPPED→COMPLETED, cancellable)
- Category management: full CRUD
- User management: list view (role, membership tier, total spent)

### Account (/account)

- Profile display + edit nickname
- Membership card + upgrade progress bar
- Change password

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and set AUTH_SECRET
cp .env.example .env
# Edit .env, replace AUTH_SECRET with a random string
# Generate with: openssl rand -base64 32

# 3. Initialize database and run migrations
npx prisma migrate dev --name init

# 4. Seed database (categories, products, admin user)
npm run db:seed

# 5. Start dev server
npm run dev
```

Open <http://localhost:3000>.

## Default Accounts

Seeded on first run:

| Email | Password | Role |
| --- | --- | --- |
| admin@example.com | admin123 | Admin |
| user@example.com | user123 | User |

## Membership Tiers

| Tier | Total Spent | Discount |
| --- | --- | --- |
| Regular | < ¥2,000 | None |
| Heartfelt 1 | ≥ ¥2,000 | 5% off |
| Heartfelt 2 | ≥ ¥5,000 | 8% off |
| Heartfelt 3 | ≥ ¥8,000 | 10% off |

- `totalSpent` accumulates at **original prices** after each order; tier auto-recalculates
- Discount applies at checkout; order snapshots freeze the discounted prices

## Project Structure

```
src/
├── app/                      # App Router pages
│   ├── account/              # User profile
│   ├── admin/                # Admin dashboard
│   │   ├── products/         # Product management
│   │   ├── orders/           # Order management
│   │   ├── categories/       # Category management
│   │   └── users/            # User list
│   ├── api/                  # API routes
│   ├── cart/                 # Shopping cart
│   ├── login/                # Login
│   ├── orders/               # Orders
│   ├── products/[id]/        # Product detail
│   └── register/             # Register
├── components/               # Reusable components
│   ├── cart/                 # AddToCartButton, CartItemRow, CartSummary
│   ├── layout/               # Header, Footer
│   ├── orders/               # OrderStatusBadge
│   ├── products/             # ProductCard, ProductGrid, ProductSearch, CategoryFilter
│   └── ui/                   # Pagination, EmptyState
└── lib/                      # Utilities
    ├── auth.ts               # Session auth + requireAdmin
    ├── membership.ts         # Membership tier config
    ├── prisma.ts             # Prisma singleton
    ├── rate-limit.ts         # Login rate limiting
    ├── utils.ts              # formatCurrency, cn
    └── validations.ts        # Zod schemas
```

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run lint` | Lint code |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed database |
| `npm run db:studio` | Open Prisma Studio |

## Design Decisions

- **Server Components first**: pages are server-rendered by default; only interactive leaf components are Client Components
- **URL searchParams for filtering**: search/category/pagination state lives in the URL — shareable and bookmarkable
- **Transactional checkout**: order creation, price snapshotting, stock deduction, cart clearing, and membership tier update all run in a single `$transaction`
- **Cookie Session**: httpOnly + SameSite=Lax + HMAC-SHA256 signature, 7-day expiry
- **Anti-enumeration**: unified "invalid email or password" error — no distinction between unknown email and wrong password
- **No image uploads**: product images use URL strings

## License

MIT
