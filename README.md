# Zarnigaar

Premium Pakistani clothing & scarves e-commerce site — Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, and Supabase (Postgres + Auth + Storage).

## Stack

- Next.js 16 (App Router, Turbopack) + TypeScript
- Tailwind CSS v4 + shadcn/ui (Base UI primitives)
- Zustand (cart / guest wishlist), React Hook Form + Zod (validated forms)
- Supabase: Postgres, Row Level Security, Auth, Storage
- Framer Motion for scroll reveals and micro-interactions

Production builds use Next.js's supported Webpack option because the installed
Turbopack version fails to resolve the existing Jost Google Font during builds.
Local development continues to use Turbopack.

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase project's anon key and service role key (Project Settings → API in the Supabase dashboard). The project URL is already set to `https://rklgjlxgnbtulnbdacwy.supabase.co`.

```bash
cp .env.example .env.local
```

`SUPABASE_SERVICE_ROLE_KEY` is server-only — it's used for guest checkout order writes, coupon validation and the contact form, all of which need to work before a user has an account. Never expose it to the client.

## 3. Run the database migrations

In the Supabase SQL Editor (or via the Supabase CLI), run the files in `supabase/migrations/` **in order**:

1. `0001_schema.sql` — all tables (profiles, products, orders, discounts, wishlists, faqs, media, etc.)
2. `0002_policies.sql` — Row Level Security policies for every table
3. `0003_storage.sql` — creates the public `media` Storage bucket + its policies
4. `0004_seed.sql` — optional starter content (categories, a handful of products, FAQs, one deal) so the storefront isn't empty. Product photography is intentionally left blank; product cards show a soft placeholder until you upload real images through `/admin/products`.
5. `0005_contact_messages.sql` — table backing the Contact page form
6. `0006_article_details.sql` — optional article-detail fields entered in admin
7. `0007_api_permissions.sql` — explicit API permissions and protected admin roles
8. `0008_remove_seed_fabric_claims.sql` — remove the original sample fabric claims
9. `0009_product_reviews.sql` — customer reviews, rating summaries and access policies
10. `0010_homepage_sections.sql` — persistent homepage visibility controlled by admins

For an existing installation with migrations 0001–0007 already applied, run
`supabase/setup/04_product_reviews_update.sql` once to apply just 0008 and 0009.
For an existing installation with migrations 0001–0009 applied, run
`supabase/setup/05_homepage_sections_update.sql` to add the section controls.

```bash
# with the Supabase CLI, from the project root:
supabase link --project-ref rklgjlxgnbtulnbdacwy
supabase db push
```

Or paste each file's contents into the SQL Editor and run them one at a time, in the order above.

## 4. Create your admin account

1. Run the app (`npm run dev`), go to `/login`, and create an account (this also works with a real user signing up).
2. In the Supabase SQL Editor, promote that user to admin:

```sql
update public.profiles set role = 'admin' where id = '<the user's auth.users id>';
```

3. Sign in again and visit `/admin` — the dashboard, orders, products, categories, collections, deals, discounts, media library and FAQs are all there.

## 5. Run the app

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000). Without real Supabase keys configured, catalog/data queries fail gracefully to empty states — the homepage, navigation and layout still render so you can preview the design immediately.

## Password recovery email setup

The login page includes **Forgot password?**: enter an email, verify the recovery
code, then enter and confirm a new password. Recovery uses Supabase's
`resetPasswordForEmail`, `verifyOtp` with `type: "recovery"`, and `updateUser`.
The recovery session stays in memory; refreshing or leaving the form requires
requesting another code. No service-role key is exposed to the browser.

In Supabase **Authentication → Email Templates → Reset Password**, configure
the email body to display the OTP rather than only a confirmation link:

```html
<h2>Reset your Zarnigaar password</h2>
<p>Enter this verification code on the page where you requested your reset:</p>
<p><strong>{{ .Token }}</strong></p>
<p>If you did not request this, you can ignore this email.</p>
```

Configure custom SMTP for production email delivery; the built-in sender's
email restrictions and rate limits also apply to recovery emails. Keep OTP
expiry and rate limits enabled. The form accepts numeric codes of 6–10 digits.

With a test account, validate: email delivery; incorrect and expired codes
cannot unlock the password form; mismatched passwords cannot be submitted;
a correct code permits updating the password; the new password signs in and
the old password no longer works. Live delivery requires Supabase configuration
and cannot be verified without access to the test inbox.

## Project structure

```
/app            Routes: (site) = storefront (shares navbar/footer/cart drawer), admin = protected dashboard
/components     ui/ (shadcn) + layout, home, product, cart, shop, admin, auth composed components
/lib            Supabase clients (browser/server/admin/middleware), pricing, payments abstraction, validation schemas
/data           Server-only data-fetching functions (Supabase queries → domain types)
/actions        Server actions (mutations): checkout, auth, wishlist, contact, admin/*
/types          Database types (mirrors the SQL schema) and domain types (Product, Category, Cart, ...)
/hooks          Client hooks: cart and guest-wishlist Zustand stores
/supabase/migrations   SQL migrations, run in numeric order (see above)
```

## Notes on a few design decisions

- **Payments**: Checkout offers Cash on Delivery and Advance Payment via Instagram or Facebook Messenger. Both save the customer, delivery details, items and server-calculated totals in admin with payment pending. Advance Payment uses the existing `online` database value, so no migration is required. After checkout, the receipt offers separate **Copy order & open Instagram** and **Copy order & open Facebook** buttons for `@zarnigaarofficial` and the Zarnigaar Facebook Page (`61596042146660`). The customer chooses a platform, then pastes and sends the same complete order message. No message is sent automatically and no payment is collected on the website. Admins verify payment before marking it paid or dispatching. Verified chat links, page fallbacks and payment labels are in `lib/social-ordering.ts`.
- **Guest receipts**: The checkout action issues a signed, HTTP-only cookie scoped to that order's confirmation URL for seven days. Only a valid receipt cookie or the order's signed-in owner/admin can load the receipt. Public order-number lookups remain blocked by RLS. Keep `SUPABASE_SERVICE_ROLE_KEY` configured server-side; rotating it invalidates guest receipt signatures.
- **Guest vs. authenticated wishlist**: guests get a `localStorage`-backed wishlist (`hooks/use-wishlist.ts`); signed-in users get one persisted in Supabase (`wishlists` / `wishlist_items`, RLS-scoped to the owner). `WishlistButton` picks whichever applies per viewer.
- **Product images**: placeholders (`components/shared/placeholder-image.tsx`) render for any product without uploaded photos, so the site never fakes photography. Upload real images per-product from `/admin/products/[id]`.
- **Shipping/coupons**: flat-rate shipping with a free-shipping threshold lives in `lib/pricing.ts` — adjust `FLAT_SHIPPING_RATE` / `FREE_SHIPPING_THRESHOLD` there. Checkout always re-prices and re-validates stock/coupons server-side (`actions/checkout.ts`), never trusting client-submitted totals.

## Customer policies

Public policy pages are available at `/privacy-policy`, `/return-refund-policy`,
`/shipping-policy` and `/terms-and-conditions`. They are linked from the footer,
checkout and relevant product details. No database migration is needed.

Shipping charges use `lib/pricing.ts`, including the same pre-discount free-shipping
threshold as checkout. The existing seven-day return window and delivery estimates
are shared through `lib/store-policies.ts`. Policy requests link to the contact
form; no unverified support email or business address is published.

Before publishing, confirm the business's return and delivery commitments and
set any fixed refund processing time and return-courier cost allocation in the
return policy. The initial wording confirms those refund arrangements with the
customer for each approved request. Review the privacy policy when adding new
service providers or tracking tools.

## Admin content management

The home page shows the supplied collection photo in its hero, scroll-linked
parallax, and separate horizontal rows for Scarves and Our Articles. Scarves come
from the Scarves category. Our Articles appears directly below Scarves and uses
the Clothing category, matching the products on the Women page. The row's View
All link opens `/women`; no separate collection is required. Published products
appear in their row, with featured products first. Scrolling supports touch,
keyboard and arrow controls, and respects reduced-motion preferences.

Use `/admin/sections` (Website Sections) to show or hide the hero, product rows,
individual promotion tiles and deal banners. Changes save automatically and are
stored in Supabase. Apply `supabase/setup/05_homepage_sections_update.sql` first
on an existing database. Seasonal Favorites has been removed. Placeholder
promotion tiles start hidden; empty product rows and deals without uploaded
images are omitted. Safe defaults also apply while the settings table is unavailable.

Fabric information is entered manually per article in `/admin/products`; blank
fabric and care fields stay hidden. Website copy and fresh sample inventory
do not assume a fabric type. Existing installations should apply
`supabase/setup/04_product_reviews_update.sql` to remove original sample fabric
claims and install product reviews. It preserves merchant-entered fabric details
and edited descriptions. Do not rerun the full initialization on an existing database.

Product pages include real ratings, written reviews and pagination. Signed-in
customers can create one review per product, then edit or remove their own review.
Product cards show each product's actual average and review count. Review authors
use account profile names; email addresses are not displayed.

Use `/admin/products` to create articles with name, description, fabric details,
additional article details, sizes, colors, care instructions, design philosophy,
price, stock and publication status. Save a new article first, then upload its
photos from the edit page. Draft and archived articles remain hidden from the
storefront. Optional detail sections appear on the product page when populated.

Before deploying these article fields, apply
`supabase/migrations/0006_article_details.sql` in the Supabase SQL Editor after
migrations 0001–0005. This additive migration preserves existing products and
uses their existing admin write policies. It has not been applied automatically
to the hosted project.

Use `/admin/deals` to upload a promotion image (PNG, JPEG, WebP or AVIF, up to
5 MB), set its title, description, CTA label and destination, and activate or
hide it. Destinations accept site paths such as `/women` or HTTPS links. All
active deals within their stored date window appear on the homepage. Uploads
require the `media` bucket and admin policies from migration 0003.

Use `/admin/customers` to view registered account email, name, signup date,
latest sign-in date and confirmation status, with 50 accounts per page.
Dates use Pakistan time. This screen is admin-only and requires the server-side
`SUPABASE_SERVICE_ROLE_KEY` in Vercel's environment settings. It does not expose
credentials, list live visitors, or retain a history of every sign-in.

Validation commands:

```bash
npm run lint
npx --no-install next typegen
npx --no-install tsc --noEmit
node --experimental-strip-types --test tests/admin-content.test.mjs
npm run build
```

After configuring the database and environment, verify with an admin account:
create a draft article with all detail fields, upload photos, publish it and
check its product page; create and edit multiple deals and check their images
and CTA destinations on the homepage; open Customers and check pagination.
Confirm a customer account cannot access any admin page or invoke admin writes.
