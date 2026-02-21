# Implementation Plan: DJB Party Needs Reservation System

This document breaks down the full build into 18 phases with detailed tasks, files to create, and dependencies.

---

## Phase 1: Project Setup
**Goal:** Initialize the project with all core tooling configured and ready to develop.

### Tasks
- [ ] Create Next.js 14+ project with App Router and TypeScript
- [ ] Install and configure Tailwind CSS
- [ ] Initialize Convex backend (`npx convex init`)
- [ ] Install and configure shadcn/ui (`npx shadcn-ui@latest init`)
- [ ] Install core shadcn components: Button, Input, Card, Dialog, Table, Badge, Tabs, Calendar, Select, Dropdown, Toast, Skeleton, Sheet, Avatar, Separator
- [ ] Set up project folder structure (`/components`, `/lib`, `/contexts`, `/hooks`, `/types`)
- [ ] Create `.env.local` with Convex URL placeholder
- [ ] Configure Convex provider in root layout
- [ ] Set up base Tailwind theme (colors, fonts matching DJB branding)
- [ ] Create base layout with placeholder Header and Footer

### Files Created
```
package.json
tsconfig.json
next.config.ts
tailwind.config.ts
postcss.config.js
components.json (shadcn)
.env.local
convex/_generated/ (auto)
app/layout.tsx
app/globals.css
components/ui/ (shadcn components)
components/shared/header.tsx
components/shared/footer.tsx
lib/utils.ts
types/index.ts
```

### Dependencies
```
next, react, react-dom, typescript
tailwindcss, postcss, autoprefixer
convex
@radix-ui/* (via shadcn)
class-variance-authority, clsx, tailwind-merge
lucide-react
```

---

## Phase 2: Convex Schema
**Goal:** Define all database tables with proper types and indexes.

### Tasks
- [ ] Define `users` table schema with email index
- [ ] Define `rentalItems` table schema with category index
- [ ] Define `venue` table schema (single document)
- [ ] Define `decorations` table schema with category index
- [ ] Define `packages` table schema
- [ ] Define `bookings` table schema with userId, status, and date indexes
- [ ] Define `payments` table schema with bookingId index
- [ ] Define `promotions` table schema with code index
- [ ] Define `settings` table schema with key index
- [ ] Run `npx convex dev` to validate schema
- [ ] Create seed data script for initial inventory (3 karaoke, 15 small tables, 15 large tables, 90 chairs, 1 tent)

### Files Created
```
convex/schema.ts
convex/seed.ts (seed data mutation)
```

### Key Indexes
```
users         -> by_email
rentalItems   -> by_category, by_isActive
decorations   -> by_category, by_isActive
bookings      -> by_userId, by_status, by_startDate, by_bookingType
payments      -> by_bookingId
promotions    -> by_code
settings      -> by_key
```

---

## Phase 3: Authentication
**Goal:** Working email/password auth with role-based access (client/admin).

### Tasks
- [ ] Create password hashing utility (bcrypt via Convex action)
- [ ] Create `register` mutation (validate email uniqueness, hash password, create user)
- [ ] Create `login` mutation (verify email/password, return session token)
- [ ] Create `logout` mutation (invalidate session)
- [ ] Create `getCurrentUser` query (return current user from session)
- [ ] Create `forgotPassword` action (generate reset token, send email)
- [ ] Create `resetPassword` mutation (validate token, update password)
- [ ] Build AuthContext provider (wrap app, expose auth state + methods)
- [ ] Build useAuth hook (login, register, logout, currentUser, isAdmin)
- [ ] Build Login page (`/auth/login`)
- [ ] Build Register page (`/auth/register`)
- [ ] Build Forgot Password page (`/auth/forgot-password`)
- [ ] Create admin middleware (protect `/admin/*` routes)
- [ ] Create auth middleware (protect `/bookings`, `/book`, `/profile` routes)
- [ ] Seed an admin account for testing

### Files Created
```
convex/users.ts (queries + mutations)
convex/auth.ts (auth helpers)
contexts/AuthContext.tsx
hooks/useAuth.ts
app/(auth)/auth/login/page.tsx
app/(auth)/auth/register/page.tsx
app/(auth)/auth/forgot-password/page.tsx
middleware.ts (Next.js route protection)
lib/validators.ts (email, password validation)
```

### Depends On
- Phase 1 (project setup)
- Phase 2 (users schema)

---

## Phase 4: Rental Items Module
**Goal:** Client can browse rental items. Admin can CRUD items with images and pricing.

### Tasks
- [ ] Create `listRentalItems` query (with optional category filter)
- [ ] Create `getRentalItem` query (by ID)
- [ ] Create `searchRentalItems` query (text search)
- [ ] Create `createRentalItem` mutation (admin only)
- [ ] Create `updateRentalItem` mutation (admin only)
- [ ] Create `deleteRentalItem` mutation (admin only)
- [ ] Create `toggleRentalItemActive` mutation (admin only)
- [ ] Set up Convex file storage for image uploads
- [ ] Create `uploadImage` action and `getImageUrl` query
- [ ] Build ItemCard component (image, name, price, availability badge)
- [ ] Build ItemGrid component (responsive grid layout)
- [ ] Build Rentals catalog page (`/rentals`) with search, category filters
- [ ] Build Rental item detail page (`/rentals/[id]`) with image gallery, specs, calendar, quantity selector
- [ ] Build Admin Inventory page (`/admin/inventory`) with data table, CRUD forms, image upload

### Files Created
```
convex/rentalItems.ts
convex/storage.ts (file upload helpers)
components/rentals/item-card.tsx
components/rentals/item-grid.tsx
components/rentals/item-detail.tsx
components/rentals/category-filter.tsx
components/rentals/search-bar.tsx
app/(public)/rentals/page.tsx
app/(public)/rentals/[id]/page.tsx
app/(admin)/admin/inventory/page.tsx
components/admin/inventory-form.tsx
components/admin/inventory-table.tsx
```

### Depends On
- Phase 2 (rentalItems schema)
- Phase 3 (admin auth for CRUD)

---

## Phase 5: Venue Module
**Goal:** Single venue page for clients. Admin can edit venue details and pricing.

### Tasks
- [ ] Create `getVenue` query (returns the single venue document)
- [ ] Create `updateVenue` mutation (admin only)
- [ ] Create `initializeVenue` mutation (seed initial venue data)
- [ ] Build VenueGallery component (image carousel/grid)
- [ ] Build VenueInfo component (description, capacity, amenities, pricing)
- [ ] Build VenueCalendar component (shows booked/available dates)
- [ ] Build Venue page (`/venue`) with gallery, info, calendar, "Book Venue" CTA
- [ ] Build Admin Venue page (`/admin/venue`) with edit form, image management

### Files Created
```
convex/venue.ts
components/venue/venue-gallery.tsx
components/venue/venue-info.tsx
components/venue/venue-calendar.tsx
app/(public)/venue/page.tsx
app/(admin)/admin/venue/page.tsx
components/admin/venue-form.tsx
```

### Depends On
- Phase 2 (venue schema)
- Phase 3 (admin auth)

---

## Phase 6: Decoration Module
**Goal:** Clients browse decoration packages. Admin manages decoration CRUD.

### Tasks
- [ ] Create `listDecorations` query (with optional category filter)
- [ ] Create `getDecoration` query (by ID)
- [ ] Create `createDecoration` mutation (admin only)
- [ ] Create `updateDecoration` mutation (admin only)
- [ ] Create `deleteDecoration` mutation (admin only)
- [ ] Build DecorationCard component (image, name, price, included items)
- [ ] Build DecorationGrid component
- [ ] Build Decorations page (`/decorations`)
- [ ] Build Admin Decorations page (`/admin/decorations`) with CRUD

### Files Created
```
convex/decorations.ts
components/decorations/decoration-card.tsx
components/decorations/decoration-grid.tsx
app/(public)/decorations/page.tsx
app/(admin)/admin/decorations/page.tsx
components/admin/decoration-form.tsx
```

### Depends On
- Phase 2 (decorations schema)
- Phase 3 (admin auth)

---

## Phase 7: Package Module
**Goal:** Admin creates party packages. Clients can browse and select packages.

### Tasks
- [ ] Create `listPackages` query
- [ ] Create `getPackage` query (by ID, includes resolved item names)
- [ ] Create `createPackage` mutation (admin only - select items, quantities, optional decoration, venue, set price)
- [ ] Create `updatePackage` mutation (admin only)
- [ ] Create `deletePackage` mutation (admin only)
- [ ] Build PackageCard component (name, included items summary, price, image)
- [ ] Build PackageDetail component (full breakdown of items, quantities, pricing)
- [ ] Build Packages listing page (`/packages`)
- [ ] Build Package detail page (`/packages/[id]`)
- [ ] Build Admin Packages page (`/admin/packages`) with bundle builder form

### Files Created
```
convex/packages.ts
components/packages/package-card.tsx
components/packages/package-detail.tsx
components/packages/package-grid.tsx
app/(public)/packages/page.tsx
app/(public)/packages/[id]/page.tsx
app/(admin)/admin/packages/page.tsx
components/admin/package-form.tsx
components/admin/package-item-selector.tsx
```

### Depends On
- Phase 4 (rentalItems exist to reference)
- Phase 6 (decorations exist to reference)

---

## Phase 8: Availability Calendar
**Goal:** Interactive calendar showing real-time item availability with color coding.

### Tasks
- [ ] Install react-big-calendar (or FullCalendar)
- [ ] Create `getAvailability` query (given date range, return available counts per item)
- [ ] Create `getVenueAvailability` query (given date range, return booked dates)
- [ ] Create `getBookedItemsForDate` query (returns all bookings overlapping a specific date)
- [ ] Implement venue-karaoke logic (when venue is booked, only 2 karaoke available)
- [ ] Build AvailabilityCalendar component (month view, color-coded dates)
- [ ] Build DateRangePicker component (select start/end dates for booking)
- [ ] Build StockIndicator component (shows "X of Y available" per item for selected dates)
- [ ] Create useAvailability hook (wraps availability queries)
- [ ] Integrate calendar into rental item detail page
- [ ] Integrate calendar into venue page

### Files Created
```
convex/availability.ts (availability queries)
components/calendar/availability-calendar.tsx
components/calendar/date-range-picker.tsx
components/calendar/stock-indicator.tsx
hooks/useAvailability.ts
```

### Depends On
- Phase 4 (rentalItems)
- Phase 5 (venue)

---

## Phase 9: Booking System
**Goal:** Complete multi-step booking flow for equipment, venue, and packages.

### Tasks
- [ ] Create BookingCartContext (manages booking state through multi-step flow)
- [ ] Create `createBooking` mutation (validates availability, creates booking, updates status)
- [ ] Create `getBooking` query (by ID)
- [ ] Create `listClientBookings` query (by userId, with status filter)
- [ ] Create `cancelBooking` mutation (client cancels their booking)
- [ ] Implement double-booking prevention (check availability in mutation)
- [ ] Implement pricing calculation logic (`lib/pricing.ts`)
- [ ] Build BookingFlow component (multi-step wizard):
  - Step 1: Choose type (equipment/venue/package)
  - Step 2: Select items + quantities (or package)
  - Step 3: Select dates (calendar integration)
  - Step 4: Add decorations (optional)
  - Step 5: Delivery details (address, notes)
  - Step 6: Promo code (optional)
  - Step 7: Review order (summary with totals)
  - Step 8: Payment selection (online / pay later)
  - Step 9: Confirmation
- [ ] Build BookingSummary component (order summary sidebar)
- [ ] Build Booking page (`/book`)
- [ ] Build Client Bookings list page (`/bookings`)
- [ ] Build Client Booking detail page (`/bookings/[id]`)
- [ ] Create useBooking hook

### Files Created
```
convex/bookings.ts
contexts/BookingCartContext.tsx
hooks/useBooking.ts
lib/pricing.ts
components/booking/booking-flow.tsx
components/booking/step-type-select.tsx
components/booking/step-item-select.tsx
components/booking/step-date-select.tsx
components/booking/step-decorations.tsx
components/booking/step-delivery.tsx
components/booking/step-promo.tsx
components/booking/step-review.tsx
components/booking/step-payment.tsx
components/booking/step-confirmation.tsx
components/booking/booking-summary.tsx
app/(protected)/book/page.tsx
app/(protected)/bookings/page.tsx
app/(protected)/bookings/[id]/page.tsx
components/booking/booking-card.tsx
components/booking/booking-detail.tsx
```

### Depends On
- Phase 4, 5, 6, 7 (all item types exist)
- Phase 8 (availability calendar)
- Phase 3 (auth - client must be logged in)

---

## Phase 10: Payment Integration
**Goal:** Stripe for online payments, pay-later flow for cash on delivery.

### Tasks
- [ ] Install Stripe packages (`stripe`, `@stripe/stripe-js`, `@stripe/react-stripe-js`)
- [ ] Create Stripe checkout session action (Convex action calling Stripe API)
- [ ] Create payment webhook handler (Next.js API route for Stripe webhooks)
- [ ] Create `createPayment` mutation (record payment in DB)
- [ ] Create `updatePaymentStatus` mutation (webhook updates status)
- [ ] Create `getPaymentByBooking` query
- [ ] Implement pay-later flow (booking confirmed, payment status "pending")
- [ ] Create `markAsPaid` mutation (admin marks pay-later bookings as paid)
- [ ] Build payment selection UI in booking flow (Step 8)
- [ ] Build Stripe checkout redirect
- [ ] Build payment success/cancel pages
- [ ] Generate digital receipt component

### Files Created
```
convex/payments.ts
app/api/webhooks/stripe/route.ts
lib/stripe.ts (Stripe client config)
components/booking/payment-selector.tsx
components/booking/stripe-checkout.tsx
app/(protected)/bookings/[id]/receipt/page.tsx (optional)
```

### Depends On
- Phase 9 (booking system)
- Stripe account + API keys in `.env.local`

---

## Phase 11: Delivery Management
**Goal:** Track delivery and pickup status. Admin manages delivery schedule.

### Tasks
- [ ] Create `updateDeliveryStatus` mutation (admin only)
- [ ] Create `getTodayDeliveries` query (all bookings with delivery today)
- [ ] Create `getTodayPickups` query (all bookings with pickup today)
- [ ] Create `getDeliveryHistory` query (past deliveries with filters)
- [ ] Implement auto pickup date calculation (8 AM day after endDate)
- [ ] Build Admin Delivery page (`/admin/delivery`) with today's schedule, status controls
- [ ] Build delivery status badge component (pending/dispatched/delivered/picked_up)
- [ ] Add delivery status to client booking detail page

### Files Created
```
app/(admin)/admin/delivery/page.tsx
components/admin/delivery-schedule.tsx
components/admin/delivery-status-badge.tsx
components/admin/pickup-schedule.tsx
```

### Depends On
- Phase 9 (bookings exist)

---

## Phase 12: Admin Dashboard
**Goal:** Admin home with metrics, charts, and quick actions.

### Tasks
- [ ] Install charting library (recharts recommended)
- [ ] Create `getDashboardMetrics` query (today's bookings, weekly revenue, pending count, active rentals)
- [ ] Create `getRevenueByPeriod` query (daily/weekly/monthly revenue data)
- [ ] Create `getBookingVolumeByPeriod` query (booking counts over time)
- [ ] Create `getPopularItems` query (most rented items ranking)
- [ ] Create `getVenueUtilization` query (percentage of days booked)
- [ ] Create `getRevenueBreakdown` query (by category: equipment/venue/decorations/packages)
- [ ] Build MetricCard component (number + label + trend indicator)
- [ ] Build RevenueChart component (line chart)
- [ ] Build BookingVolumeChart component (bar chart)
- [ ] Build PopularItemsList component
- [ ] Build Admin Dashboard page (`/admin`)
- [ ] Build Admin Analytics page (`/admin/analytics`) with full reports
- [ ] Build Admin Bookings page (`/admin/bookings`) with filters, status management
- [ ] Build Admin Booking detail page (`/admin/bookings/[id]`) with actions

### Files Created
```
convex/analytics.ts
app/(admin)/admin/page.tsx (dashboard home)
app/(admin)/admin/analytics/page.tsx
app/(admin)/admin/bookings/page.tsx
app/(admin)/admin/bookings/[id]/page.tsx
components/admin/metric-card.tsx
components/admin/revenue-chart.tsx
components/admin/booking-volume-chart.tsx
components/admin/popular-items.tsx
components/admin/revenue-breakdown.tsx
components/admin/booking-table.tsx
components/admin/booking-actions.tsx
```

### Depends On
- Phase 9 (bookings data to analyze)
- Phase 10 (payment data for revenue)

---

## Phase 13: Client Management
**Goal:** Admin can view clients, their booking history, and spending.

### Tasks
- [ ] Create `listClients` query (all users with role "client", with search)
- [ ] Create `getClientProfile` query (client info + booking history + total spending)
- [ ] Create `getClientBookingStats` query (frequency, favorite items, avg spend)
- [ ] Build Admin Clients page (`/admin/clients`) with searchable table
- [ ] Build Client profile detail view (modal or page)
- [ ] Build Client profile page for clients themselves (`/profile`)

### Files Created
```
app/(admin)/admin/clients/page.tsx
components/admin/client-table.tsx
components/admin/client-profile.tsx
app/(protected)/profile/page.tsx
components/shared/profile-form.tsx
```

### Depends On
- Phase 3 (users exist)
- Phase 9 (bookings for history)

---

## Phase 14: Promotions System
**Goal:** Admin creates/manages discount codes. Clients apply during booking.

### Tasks
- [ ] Create `createPromotion` mutation (admin only)
- [ ] Create `updatePromotion` mutation (admin only)
- [ ] Create `deletePromotion` mutation (admin only)
- [ ] Create `listPromotions` query (admin view)
- [ ] Create `validatePromoCode` query (check code validity, return discount details)
- [ ] Create `applyPromoCode` mutation (increment usage count)
- [ ] Implement promo validation logic (expiry, max uses, min order, applicable categories)
- [ ] Build Admin Promotions page (`/admin/promotions`) with CRUD
- [ ] Integrate promo code input into booking flow (Step 6)

### Files Created
```
convex/promotions.ts
app/(admin)/admin/promotions/page.tsx
components/admin/promotion-form.tsx
components/admin/promotion-table.tsx
components/booking/promo-code-input.tsx
```

### Depends On
- Phase 9 (booking flow to integrate into)

---

## Phase 15: Email System
**Goal:** All transactional emails working via Resend.

### Tasks
- [ ] Install Resend SDK
- [ ] Create email sending action (Convex action wrapping Resend API)
- [ ] Create email templates (React Email or HTML strings):
  - Welcome email
  - Booking confirmation
  - Booking approved
  - Booking cancelled
  - Payment receipt
  - Delivery dispatched
  - Booking reminder (1 day before)
  - Pickup reminder
  - Thank you
  - Password reset
- [ ] Create Convex cron job for booking reminders (runs daily, finds tomorrow's bookings)
- [ ] Create Convex cron job for pickup reminders
- [ ] Integrate email triggers into existing mutations (register, booking create, status change, payment)

### Files Created
```
convex/emails.ts (email sending actions)
convex/crons.ts (scheduled jobs)
lib/email-templates.ts (template functions)
```

### Depends On
- Phase 3 (registration trigger)
- Phase 9 (booking triggers)
- Phase 10 (payment triggers)
- Phase 11 (delivery triggers)
- Resend API key in `.env.local`

---

## Phase 16: Landing Page
**Goal:** Attractive landing page showcasing DJB services.

### Tasks
- [ ] Build Hero section (party imagery, headline, "Browse Rentals" + "Book Venue" CTAs)
- [ ] Build Services section (karaoke, tables/chairs, venue, decorations overview)
- [ ] Build Featured Packages section (show top 3 admin-created packages)
- [ ] Build How It Works section (Browse -> Book -> Delivered at 8 AM -> Enjoy)
- [ ] Build Testimonials section (placeholder for future reviews)
- [ ] Build CTA section (final call to action)
- [ ] Ensure responsive layout and mobile optimization
- [ ] Build shared Navbar with mobile hamburger menu
- [ ] Build Footer with business info, quick links, contact

### Files Created
```
app/(public)/page.tsx (landing page - rewrite)
components/shared/navbar.tsx (full navigation)
components/shared/mobile-nav.tsx
components/shared/footer.tsx (full footer)
components/landing/hero.tsx
components/landing/services.tsx
components/landing/featured-packages.tsx
components/landing/how-it-works.tsx
components/landing/testimonials.tsx
components/landing/cta-section.tsx
```

### Depends On
- Phase 7 (packages to feature)

---

## Phase 17: Settings Module
**Goal:** Admin can configure business settings.

### Tasks
- [ ] Create `getSetting` query (by key)
- [ ] Create `getSettings` query (all settings)
- [ ] Create `updateSetting` mutation (admin only)
- [ ] Create `initializeSettings` mutation (seed default settings)
- [ ] Build Admin Settings page (`/admin/settings`)
- [ ] Implement delivery fee setting (used in booking calculation)
- [ ] Implement business info settings (name, address, phone - shown in footer, emails)

### Files Created
```
convex/settings.ts
app/(admin)/admin/settings/page.tsx
components/admin/settings-form.tsx
```

### Default Settings
```
deliveryFee: "500"
businessName: "DJB Party Needs"
businessAddress: "..."
businessPhone: "..."
businessEmail: "..."
defaultRentalHours: "24"
```

### Depends On
- Phase 2 (settings schema)

---

## Phase 18: Admin Calendar
**Goal:** Full calendar scheduling view for admin.

### Tasks
- [ ] Create `getAllBookingsForCalendar` query (returns all bookings with date ranges for calendar display)
- [ ] Create `getDateDetail` query (all bookings + item availability for a specific date)
- [ ] Build AdminCalendar component (full calendar with day/week/month views)
- [ ] Implement color coding by booking type (Blue=equipment, Purple=venue, Green=package)
- [ ] Implement status visual coding (Solid=confirmed, Striped=pending, Grey=cancelled)
- [ ] Build date detail panel (click date -> show all bookings, available stock)
- [ ] Build Admin Calendar page (`/admin/calendar`)

### Files Created
```
app/(admin)/admin/calendar/page.tsx
components/admin/admin-calendar.tsx
components/admin/calendar-event.tsx
components/admin/date-detail-panel.tsx
```

### Depends On
- Phase 8 (availability logic)
- Phase 9 (bookings to display)

---

## Phase 19: Polish & Testing
**Goal:** Production-ready quality. All edge cases handled.

### Tasks
- [ ] Add loading skeletons to all pages
- [ ] Add error boundaries and error states
- [ ] Add empty states (no bookings, no results, no items)
- [ ] Add toast notifications for all actions (success/error)
- [ ] Responsive testing: mobile (375px), tablet (768px), desktop (1280px)
- [ ] Double-booking prevention edge case testing
- [ ] Expired promo code handling
- [ ] Max stock enforcement testing
- [ ] Venue + karaoke availability cross-check testing
- [ ] Multi-day booking pricing verification
- [ ] Delivery time (8 AM) enforcement verification
- [ ] Payment flow testing (Stripe test mode)
- [ ] Email delivery verification
- [ ] Admin CRUD operations full testing
- [ ] SEO meta tags for public pages
- [ ] Favicon and app icons
- [ ] 404 page
- [ ] Performance optimization (image optimization, lazy loading)

### Files Created
```
app/not-found.tsx
components/shared/loading-skeleton.tsx
components/shared/error-boundary.tsx
components/shared/empty-state.tsx
app/favicon.ico
```

---

## Dependency Graph Summary

```
Phase 1 (Setup)
  └── Phase 2 (Schema)
       ├── Phase 3 (Auth)
       │    ├── Phase 4 (Rental Items)
       │    │    ├── Phase 7 (Packages) ← also needs Phase 6
       │    │    └── Phase 8 (Calendar) ← also needs Phase 5
       │    │         └── Phase 9 (Booking System) ← needs 4,5,6,7,8
       │    │              ├── Phase 10 (Payments)
       │    │              ├── Phase 11 (Delivery)
       │    │              ├── Phase 12 (Dashboard) ← also needs Phase 10
       │    │              ├── Phase 13 (Client Mgmt)
       │    │              ├── Phase 14 (Promotions)
       │    │              ├── Phase 15 (Emails) ← needs 3,9,10,11
       │    │              └── Phase 18 (Admin Calendar) ← needs 8,9
       │    ├── Phase 5 (Venue)
       │    └── Phase 6 (Decorations)
       └── Phase 17 (Settings)

Phase 16 (Landing Page) ← needs Phase 7
Phase 19 (Polish) ← needs everything
```

---

## Quick Reference: All Convex Files

| File | Purpose |
|------|---------|
| `convex/schema.ts` | All table definitions |
| `convex/users.ts` | Auth queries & mutations |
| `convex/auth.ts` | Auth helper functions |
| `convex/rentalItems.ts` | Rental item CRUD |
| `convex/venue.ts` | Venue CRUD |
| `convex/decorations.ts` | Decoration CRUD |
| `convex/packages.ts` | Package CRUD |
| `convex/bookings.ts` | Booking CRUD + availability checks |
| `convex/availability.ts` | Availability queries |
| `convex/payments.ts` | Payment CRUD |
| `convex/promotions.ts` | Promotion CRUD + validation |
| `convex/settings.ts` | Settings CRUD |
| `convex/analytics.ts` | Dashboard/analytics queries |
| `convex/emails.ts` | Email sending actions |
| `convex/storage.ts` | File upload helpers |
| `convex/seed.ts` | Seed data |
| `convex/crons.ts` | Scheduled jobs (reminders) |
