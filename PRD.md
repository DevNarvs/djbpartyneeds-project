# PRD: DJB Party Needs Reservation System

## Context

DJB Party Needs is a local party rental business that rents karaoke equipment, tables, chairs, tents, and an indoor venue/function hall. The business needs a web-based reservation system where clients can browse available items, book equipment or the venue, add decoration packages, and manage their reservations. Admins manage inventory, bookings, pricing, packages, analytics, promotions, and deliveries. This is a full product build (not phased MVP).

---

## 1. Project Overview

| Item | Detail |
|------|--------|
| **Product Name** | DJB Party Needs Reservation System |
| **Type** | Full-stack web application |
| **Tech Stack** | Next.js (App Router), React.js, Tailwind CSS, Convex (DB + backend) |
| **Auth** | Email/Password (custom via Convex) |
| **State Management** | React Context + Convex real-time queries (no external library) |
| **Language** | English only |
| **Target** | Desktop & Mobile responsive |

---

## 2. Business Model & Inventory

### 2.1 Actual Inventory

| Item | Quantity | Rental Type |
|------|----------|-------------|
| Karaoke Unit (identical sets) | 3 | Per day (24hrs) |
| Small Table | ~15 | Per day (24hrs) |
| Large Table | ~15 | Per day (24hrs) |
| Chairs | ~90 | Per day (24hrs) |
| Tent | 1 | Per day (24hrs) |
| Indoor Venue/Function Hall | 1 | Per day (24hrs) |

### 2.2 Rental Rules

- **Default rental period:** 24 hours
- **No half-day rentals** unless admin explicitly sets a custom duration override
- **Delivery time:** Always 8:00 AM on the start date
- **Pickup time:** 8:00 AM the next day (or after the last rental day for multi-day)
- **Multi-day rentals:** Allowed. Price = daily rate x number of days
- **Delivery only** - no client pickup option
- **Admin controls all pricing** from the dashboard

### 2.3 Revenue Streams

1. **Equipment Rental** - Karaoke units, tables, chairs, tent rented individually or as part of a package
2. **Venue Booking** - Indoor function hall (always includes 1 karaoke unit in the booking)
3. **Decoration Packages** - Add-on decoration/theme services for any booking
4. **Pre-made Packages** - Admin-created bundles (e.g., "Birthday Package: 1 karaoke + 10 chairs + 3 tables + decorations")

### 2.4 Booking Types

| Booking Type | Description |
|--------------|-------------|
| **Equipment Only** | Client rents any combination of karaoke, tables, chairs, tent (delivered to their address) |
| **Venue Booking** | Client books the indoor hall (automatically includes 1 karaoke unit). Can add tables/chairs/tent/decorations |
| **Package Booking** | Client selects an admin-created package. Can customize by adding more items |
| **Individual Items** | Client can rent just tables, just chairs, etc. without karaoke - no restrictions |

**Key Rule:** Venue booking ALWAYS includes 1 karaoke unit (bundled in venue price).

---

## 3. Roles & Permissions

### 3.1 Client
- Register/login with email and password
- Browse all rental items (karaoke, tables, chairs, tent)
- View venue details and availability
- Browse decoration packages
- Browse admin-created party packages
- View real-time availability via interactive full calendar (color-coded)
- Create bookings (equipment, venue, or package)
- Add decorations to any booking
- Choose payment: online OR reserve & pay later
- View and manage bookings (upcoming, past, cancelled)
- Receive email confirmations and reminders

### 3.2 Admin
- Secure admin login (role-based)
- **Inventory Management:** CRUD on all items (karaoke units, tables, chairs, tent), set quantities and pricing
- **Venue Management:** CRUD on venue, set pricing, manage availability
- **Decoration Management:** CRUD on decoration packages
- **Package Management:** Create, edit, delete custom party packages (bundles of items + optional decorations)
- **Booking Management:** Approve, reject, cancel, reschedule bookings
- **Calendar Scheduling:** Full calendar view of all bookings
- **Analytics Dashboard:** Revenue, booking volume, popular items, trends
- **Revenue Reports:** Daily, weekly, monthly
- **Client Management:** View clients, booking history, spending
- **Promotions/Coupons:** Create and manage discount codes
- **Delivery Management:** Track delivery status, manage delivery schedule
- **Pricing Control:** Update all prices from the dashboard
- **Custom Duration Override:** Can set non-24hr rental periods for special cases

---

## 4. Feature Specifications

### 4.1 Authentication System

| Feature | Description |
|---------|-------------|
| Registration | Email, password, full name, phone number, delivery address |
| Login | Email + password with session management |
| Password Reset | Email-based password reset flow |
| Role Management | `client` and `admin` roles stored in users table |
| Session | Convex session tokens, auto-logout on expiry |

**Convex Schema - Users Table:**
```
users {
  email: string (unique, indexed)
  passwordHash: string
  fullName: string
  phone: string
  address: string
  role: "client" | "admin"
  createdAt: number
  updatedAt: number
}
```

---

### 4.2 Rental Items Catalog

**Pages:** `/rentals`, `/rentals/[id]`

Instead of a generic "equipment" catalog, the system displays the actual DJB inventory organized by category.

| Feature | Description |
|---------|-------------|
| Item Listing | Grid view with image, name, price/day, available quantity, availability badge |
| Categories | Karaoke Units, Tables (Small/Large), Chairs, Tent |
| Search | Text search by item name |
| Filters | Category, availability, price range |
| Detail Page | Images, description, price per day, stock count, availability calendar, quantity selector, "Add to Booking" CTA |
| Real-time Availability | Convex real-time query showing how many units are available on selected dates |
| Quantity Selection | Client selects how many they need (up to available stock for their dates) |

**Convex Schema - RentalItems Table:**
```
rentalItems {
  name: string
  description: string
  category: "karaoke" | "table_small" | "table_large" | "chair" | "tent"
  images: string[] (Convex file storage URLs)
  pricePerDay: number
  totalStock: number
  specifications: string (optional, e.g., "Includes mic, speaker, screen")
  isActive: boolean
  createdAt: number
  updatedAt: number
}
```

**Initial Seed Data:**
| Item | Category | Stock |
|------|----------|-------|
| Karaoke Set | karaoke | 3 |
| Small Table | table_small | 15 |
| Large Table | table_large | 15 |
| Chair | chair | 90 |
| Tent | tent | 1 |

---

### 4.3 Venue

**Pages:** `/venue`

Since there is only 1 venue, this is a single dedicated page (not a listing).

| Feature | Description |
|---------|-------------|
| Venue Page | Photo gallery, description, capacity, amenities, pricing, full calendar |
| Amenities | Sound system, karaoke (included), seating, AC, restroom, parking, etc. |
| Pricing | Per day (24hrs), set by admin. Includes 1 karaoke unit |
| Calendar | Full interactive calendar showing booked/available dates |
| Booking CTA | "Book Venue" button leads to venue booking flow |
| Add-ons | During venue booking, client can add extra tables, chairs, tent, decorations |

**Convex Schema - Venue Table:**
```
venue {
  name: string (default: "DJB Function Hall")
  description: string
  images: string[]
  capacity: number
  pricePerDay: number (includes 1 karaoke unit)
  amenities: string[]
  address: string
  isActive: boolean
  createdAt: number
  updatedAt: number
}
```

---

### 4.4 Decoration Packages

**Pages:** `/decorations`, integrated into booking flow

| Feature | Description |
|---------|-------------|
| Package Listing | Cards with image, name, description, price, included items |
| Categories | Birthday, Wedding, Corporate, Kids Party, Holiday, Custom |
| Add to Booking | Clients can add decoration packages during booking flow |
| Custom Request | Text field for special decoration requests |
| Admin Managed | Admin creates/edits/deletes decoration packages with pricing |

**Convex Schema - Decorations Table:**
```
decorations {
  name: string
  description: string
  category: "birthday" | "wedding" | "corporate" | "kids" | "holiday" | "custom"
  images: string[]
  price: number
  includedItems: string[] (e.g., ["20 balloons", "1 banner", "table centerpieces"])
  isActive: boolean
  createdAt: number
  updatedAt: number
}
```

---

### 4.5 Party Packages (Admin-Created Bundles)

**Pages:** `/packages`, `/packages/[id]`

Admin can create pre-made party packages that bundle rental items + optional decorations at a package price.

| Feature | Description |
|---------|-------------|
| Package Listing | Cards showing package name, what's included, total price, image |
| Package Detail | Full breakdown of included items, quantities, pricing, "Book Package" CTA |
| Customizable | After selecting a package, clients can add more items or decorations |
| Admin CRUD | Admin creates/edits/deletes packages from dashboard |

**Convex Schema - Packages Table:**
```
packages {
  name: string (e.g., "Birthday Party Package")
  description: string
  images: string[]
  items: [{
    rentalItemId: Id<"rentalItems">
    quantity: number
  }]
  decorationId: Id<"decorations"> (optional)
  includesVenue: boolean
  packagePrice: number (can be discounted vs individual pricing)
  isActive: boolean
  createdAt: number
  updatedAt: number
}
```

---

### 4.6 Booking System

**Pages:** `/book`, `/bookings`, `/bookings/[id]`

#### Booking Flow (Step-by-Step):

1. **Choose Booking Type** - Equipment rental, Venue booking, or Package
2. **Select Items/Package**
   - Equipment: Pick items + quantities from catalog
   - Venue: Venue is pre-selected (includes 1 karaoke), add extras
   - Package: Pre-selected bundle, optionally customize
3. **Select Dates** - Interactive full calendar
   - Pick start date (delivery: 8 AM that day)
   - Pick end date or number of days (pickup: 8 AM day after end date)
   - Calendar shows real-time availability (green=available, red=fully booked, yellow=limited stock)
   - Default: 1 day (24hrs). Multi-day allowed
4. **Add Decorations** (optional) - Browse and add decoration packages
5. **Delivery Details** - Enter delivery address + any notes
6. **Apply Promo Code** (optional)
7. **Review Order** - Full summary: items, quantities, dates, decorations, delivery, promo discount, total price
8. **Payment Selection** - Pay Online (Stripe) OR Reserve & Pay Later
9. **Confirmation** - Booking confirmation page + email sent

#### Pricing Calculation:
```
Total = (Sum of: item price per day x quantity x number of days)
      + (Decoration package price, if any)
      + (Delivery fee)
      - (Promo discount, if any)

For venue bookings:
Total = (Venue price per day x number of days) [includes 1 karaoke]
      + (Extra items price)
      + (Decoration price)
      + (Delivery fee)
      - (Promo discount)

For package bookings:
Total = (Package price x number of days)
      + (Extra items added beyond package)
      + (Extra decorations)
      + (Delivery fee)
      - (Promo discount)
```

#### Calendar Features:
- Interactive month view (primary), week view (secondary)
- Color-coded: Green = all items available, Yellow = some items limited, Red = unavailable
- Click date to select start date, click again for end date (range selection)
- Shows stock availability per item for selected dates
- Real-time updates via Convex subscriptions
- Venue calendar shows booked/available dates (single resource)

#### Availability Logic:
- For each rental item: count how many are booked on the selected dates, subtract from totalStock
- If `availableOnDate < requestedQuantity` -> show unavailable
- Venue: only 1 exists, so it's either available or booked on any given day
- Karaoke with venue: 1 karaoke is reserved for venue, so only 2 karaoke units available for equipment-only rentals on days when venue is booked

**Convex Schema - Bookings Table:**
```
bookings {
  userId: Id<"users">
  bookingType: "equipment" | "venue" | "package"
  packageId: Id<"packages"> (optional, if package booking)
  items: [{
    rentalItemId: Id<"rentalItems">
    quantity: number
    pricePerDayAtBooking: number
  }]
  includesVenue: boolean
  venuePricePerDayAtBooking: number (optional)
  decorations: [{
    decorationId: Id<"decorations">
    priceAtBooking: number
  }]
  startDate: number (timestamp - delivery date, always 8 AM)
  endDate: number (timestamp - last rental day)
  numberOfDays: number
  pickupDate: number (timestamp - 8 AM day after endDate)
  deliveryAddress: string
  deliveryNotes: string
  deliveryStatus: "pending" | "dispatched" | "delivered" | "picked_up"
  paymentMethod: "online" | "pay_later"
  paymentStatus: "pending" | "paid" | "refunded"
  bookingStatus: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled"
  promoCode: string (optional)
  discountAmount: number
  deliveryFee: number
  subtotal: number
  totalAmount: number
  specialRequests: string
  adminNotes: string (internal admin notes)
  customDuration: boolean (admin override for non-24hr rental)
  createdAt: number
  updatedAt: number
}
```

---

### 4.7 Payment System

| Feature | Description |
|---------|-------------|
| Online Payment | Stripe integration for card payments |
| Pay Later | Reservation confirmed, payment collected on delivery (cash) |
| Pricing | All prices set by admin from dashboard |
| Delivery Fee | Admin-configurable flat rate |
| Auto-Calculate | System calculates total based on items x days + decorations + delivery - promo |
| Invoice/Receipt | Generate digital receipt for completed payments |

**Convex Schema - Payments Table:**
```
payments {
  bookingId: Id<"bookings">
  userId: Id<"users">
  amount: number
  method: "online" | "cash"
  status: "pending" | "completed" | "failed" | "refunded"
  stripePaymentId: string (optional)
  paidAt: number (optional)
  createdAt: number
}
```

---

### 4.8 Email Notifications

| Trigger | Recipient | Content |
|---------|-----------|---------|
| New Registration | Client | Welcome email |
| Booking Created | Client + Admin | Booking confirmation with details |
| Booking Confirmed by Admin | Client | Your booking is confirmed |
| Booking Cancelled | Client + Admin | Cancellation notice |
| Payment Received | Client | Payment receipt |
| Delivery Dispatched | Client | Your order is on the way (arriving 8 AM) |
| Booking Reminder (1 day before) | Client | Reminder: delivery tomorrow at 8 AM |
| Booking Completed | Client | Thank you + feedback request |
| Password Reset | Client | Reset link |

**Implementation:** Convex actions with Resend (recommended) or SendGrid.

---

### 4.9 Admin Dashboard

#### 4.9.1 Dashboard Home (`/admin`)
- Metric cards: Today's bookings, This week's revenue, Pending approvals, Active rentals, Items out for delivery
- Recent bookings list with quick actions
- Low stock alerts (e.g., "All 3 karaoke units booked for March 15")
- Today's deliveries and pickups

#### 4.9.2 Inventory Management (`/admin/inventory`)
- List all rental items with current stock, price, availability status
- Edit pricing per item (price per day)
- Edit stock quantities
- Enable/disable items
- Add new item types if business expands
- Image management (upload/delete via Convex file storage)

#### 4.9.3 Venue Management (`/admin/venue`)
- Edit venue details (description, images, capacity, amenities, pricing)
- View venue booking calendar
- Set venue pricing (per day, includes 1 karaoke)

#### 4.9.4 Decoration Management (`/admin/decorations`)
- CRUD on decoration packages
- Set pricing, included items, categories
- Image management

#### 4.9.5 Package Management (`/admin/packages`)
- Create new party packages (select items + quantities + optional decoration)
- Set package price (can be different from sum of individual items)
- Edit/delete existing packages
- Enable/disable packages

#### 4.9.6 Booking Management (`/admin/bookings`)
- List all bookings with filters (status, date range, type, client name)
- Approve/reject pending bookings
- Update booking status through lifecycle
- Cancel bookings (with optional refund)
- View full booking details
- Add admin notes to bookings
- Override rental duration (custom duration for special cases)

#### 4.9.7 Calendar Scheduling (`/admin/calendar`)
- Full calendar view showing ALL bookings (equipment + venue)
- Day/week/month views
- Color-coded by booking type: Blue=equipment, Purple=venue, Green=package
- Color-coded by status: Solid=confirmed, Striped=pending, Grey=cancelled
- Click on date -> see all bookings and item availability for that day
- See which karaoke units, tables, chairs, tent are booked vs available each day

#### 4.9.8 Analytics Dashboard (`/admin/analytics`)
- Revenue charts (line: daily/weekly/monthly trends)
- Booking volume (bar chart)
- Most rented items ranking
- Venue utilization rate
- Revenue breakdown: equipment vs venue vs decorations vs packages
- Client trends
- Exportable reports

#### 4.9.9 Client Management (`/admin/clients`)
- Client list with search
- View client profile: contact info, booking history, total spending
- Client booking frequency analytics

#### 4.9.10 Promotions & Coupons (`/admin/promotions`)
- Create discount codes (percentage or fixed amount)
- Set validity period
- Usage limits (total uses, per-client)
- Apply to: all, equipment-only, venue-only, decorations, specific packages
- Track redemption count and revenue impact

#### 4.9.11 Delivery Management (`/admin/delivery`)
- Today's delivery schedule (all 8 AM deliveries)
- Today's pickup schedule (all 8 AM pickups)
- Update status: pending -> dispatched -> delivered -> picked_up
- View delivery addresses
- Delivery history

#### 4.9.12 Settings (`/admin/settings`)
- Update delivery fee
- Business information (name, address, contact)
- Default rental duration (24hrs)
- Email notification toggles

**Convex Schema - Promotions Table:**
```
promotions {
  code: string (unique, indexed)
  type: "percentage" | "fixed"
  value: number
  minOrderAmount: number (optional)
  maxUses: number
  currentUses: number
  applicableTo: "all" | "equipment" | "venue" | "decorations" | "packages"
  startDate: number
  endDate: number
  isActive: boolean
  createdAt: number
}
```

**Convex Schema - Settings Table:**
```
settings {
  key: string (unique) (e.g., "deliveryFee", "businessName", "businessPhone")
  value: string
  updatedAt: number
}
```

---

## 5. Page Structure & Routing

### Client-Facing Pages
```
/                          -> Landing page (hero, services, featured packages, CTA)
/rentals                   -> All rental items catalog (karaoke, tables, chairs, tent)
/rentals/[id]              -> Rental item detail page
/venue                     -> Venue page (single venue - photo gallery, calendar, booking)
/decorations               -> Decoration packages listing
/packages                  -> Party packages listing (admin-created bundles)
/packages/[id]             -> Package detail page
/book                      -> Booking flow (multi-step form)
/bookings                  -> Client's bookings list (upcoming, past, cancelled)
/bookings/[id]             -> Booking detail page (status, items, payment)
/auth/login                -> Login page
/auth/register             -> Registration page
/auth/forgot-password      -> Password reset
/profile                   -> Client profile & settings
```

### Admin Pages
```
/admin                     -> Dashboard home (metrics, recent activity)
/admin/inventory           -> Rental items management (CRUD, pricing, stock)
/admin/venue               -> Venue management (edit details, pricing, images)
/admin/decorations         -> Decoration packages management
/admin/packages            -> Party packages management (create bundles)
/admin/bookings            -> All bookings management
/admin/bookings/[id]       -> Booking detail (admin view with actions)
/admin/calendar            -> Calendar scheduling view
/admin/clients             -> Client management
/admin/analytics           -> Analytics & revenue reports
/admin/promotions          -> Promotions & coupons
/admin/delivery            -> Delivery & pickup management
/admin/settings            -> Business settings (delivery fee, info)
```

---

## 6. Tech Architecture

### Frontend
- **Next.js 14+ (App Router)** - Server and client components, file-based routing
- **React.js** - UI components
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Pre-built accessible UI components
- **React Context** - App state (auth context, booking cart context)
- **Convex React hooks** - `useQuery`, `useMutation`, `useAction` for real-time data
- **react-big-calendar** or **FullCalendar** - Calendar views

### Backend (Convex)
- **Convex Queries** - Real-time data fetching (items, availability, bookings)
- **Convex Mutations** - Write operations (create booking, update status)
- **Convex Actions** - External API calls (Stripe, email service)
- **Convex File Storage** - Image uploads
- **Convex Scheduled Functions** - Cron for booking reminders, auto status updates
- **Convex Auth** - Custom email/password implementation

### External Services
- **Stripe** - Online payment processing
- **Resend** - Transactional email (recommended for simplicity with Convex)

### Project Structure
```
/app
  /(public)
    /page.tsx                    (landing page)
    /rentals/page.tsx            (catalog)
    /rentals/[id]/page.tsx       (item detail)
    /venue/page.tsx              (single venue page)
    /decorations/page.tsx        (decoration packages)
    /packages/page.tsx           (party packages)
    /packages/[id]/page.tsx      (package detail)
  /(auth)
    /auth/login/page.tsx
    /auth/register/page.tsx
    /auth/forgot-password/page.tsx
  /(protected)
    /book/page.tsx               (multi-step booking flow)
    /bookings/page.tsx           (client bookings list)
    /bookings/[id]/page.tsx      (booking detail)
    /profile/page.tsx
  /(admin)
    /admin/page.tsx              (dashboard)
    /admin/inventory/page.tsx
    /admin/venue/page.tsx
    /admin/decorations/page.tsx
    /admin/packages/page.tsx
    /admin/bookings/page.tsx
    /admin/bookings/[id]/page.tsx
    /admin/calendar/page.tsx
    /admin/clients/page.tsx
    /admin/analytics/page.tsx
    /admin/promotions/page.tsx
    /admin/delivery/page.tsx
    /admin/settings/page.tsx
  /layout.tsx
/components
  /ui/                (shadcn components)
  /shared/            (Header, Footer, Navbar, MobileNav)
  /rentals/           (ItemCard, ItemGrid, ItemDetail)
  /venue/             (VenueGallery, VenueCalendar, VenueInfo)
  /decorations/       (DecorationCard, DecorationGrid)
  /packages/          (PackageCard, PackageDetail)
  /booking/           (BookingFlow, BookingSummary, DatePicker, ItemSelector)
  /calendar/          (AvailabilityCalendar, AdminCalendar)
  /admin/             (MetricCard, BookingTable, InventoryForm, ChartComponents)
/convex
  /schema.ts
  /users.ts
  /rentalItems.ts
  /venue.ts
  /decorations.ts
  /packages.ts
  /bookings.ts
  /payments.ts
  /promotions.ts
  /settings.ts
  /emails.ts
  /crons.ts
/lib
  /utils.ts
  /constants.ts
  /validators.ts
  /pricing.ts          (pricing calculation logic)
/contexts
  /AuthContext.tsx
  /BookingCartContext.tsx
/hooks
  /useAuth.ts
  /useBooking.ts
  /useAvailability.ts
/types
  /index.ts
```

---

## 7. Convex Schema Summary

```typescript
// convex/schema.ts
defineSchema({
  users:        defineTable({ ... }),     // Auth & profiles
  rentalItems:  defineTable({ ... }),     // Karaoke, tables, chairs, tent
  venue:        defineTable({ ... }),     // Single venue/function hall
  decorations:  defineTable({ ... }),     // Decoration packages
  packages:     defineTable({ ... }),     // Admin-created party bundles
  bookings:     defineTable({ ... }),     // All bookings
  payments:     defineTable({ ... }),     // Payment records
  promotions:   defineTable({ ... }),     // Discount codes
  settings:     defineTable({ ... }),     // App settings (delivery fee, etc.)
});
```

---

## 8. UI/UX Design Guidelines

| Aspect | Guideline |
|--------|-----------|
| Theme | Modern, fun, vibrant - party/entertainment feel |
| Colors | Primary: Bold purple or electric blue. Accents: Neon pink, gold |
| Typography | Clean sans-serif (Inter or Poppins) |
| Layout | Responsive grid, mobile-first |
| Components | shadcn/ui for consistency and accessibility |
| Images | High-quality photos of actual DJB equipment, venue, decorations |
| Calendar | Full interactive calendar with green/yellow/red availability coding |
| Loading | Skeleton loaders for catalog and booking pages |
| Empty States | Friendly messages for no bookings, no results |
| Forms | Inline validation, clear error messages, multi-step booking wizard |
| Landing Page | Hero with party imagery, "Browse Rentals" and "Book Venue" CTAs, featured packages |

---

## 9. Email Templates Needed

1. **Welcome Email** - After registration
2. **Booking Confirmation** - After booking created (includes items, dates, delivery address, total)
3. **Booking Approved** - Admin confirms booking
4. **Booking Cancelled** - Cancellation notice
5. **Payment Receipt** - After online payment
6. **Delivery Dispatched** - "Your order is on the way! Arriving at 8 AM"
7. **Booking Reminder** - 1 day before: "Your delivery arrives tomorrow at 8 AM"
8. **Pickup Reminder** - "Our team will pick up equipment tomorrow at 8 AM"
9. **Thank You** - After booking completed
10. **Password Reset** - Reset link

---

## 10. Security Considerations

- Password hashing with bcrypt
- Input validation on all forms (client + Convex server-side validators)
- Admin route protection (Next.js middleware + Convex role check)
- Rate limiting on auth endpoints
- CSRF protection (Next.js built-in)
- Stripe handles PCI compliance for payments
- Image upload validation (file type: jpg/png/webp, max size: 5MB)
- Double-booking prevention (Convex mutations with availability checks)
- Convex handles injection prevention natively

---

## 11. Verification & Testing Plan

| Test Area | Method |
|-----------|--------|
| Auth | Register, login, logout, password reset, admin vs client access |
| Inventory CRUD | Add/edit/delete items, update stock and pricing as admin |
| Venue Management | Edit venue details, verify single-venue behavior |
| Package CRUD | Create packages, verify item bundling and pricing |
| Booking Flow | End-to-end: browse -> select -> dates -> decorations -> payment -> confirmation |
| Availability | Book all 3 karaoke units, verify 4th client booking shows unavailable |
| Venue + Karaoke | Book venue, verify only 2 karaoke units available for equipment rental |
| Calendar | Verify color-coded availability updates in real-time |
| Multi-day | Book for 3 days, verify pricing = rate x 3, verify pickup date is correct |
| Delivery Rules | Verify delivery always shows 8 AM, pickup 8 AM next day |
| Payment | Test Stripe in test mode, test pay-later flow |
| Promotions | Create coupon, apply to booking, verify discount calculation |
| Email | Verify all email triggers fire correctly |
| Admin Dashboard | Check analytics accuracy, booking management actions |
| Responsive | Test on mobile (375px), tablet (768px), desktop (1280px) |
| Edge Cases | Double booking prevention, expired promos, cancel & refund, max stock |
