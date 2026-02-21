# DJB Party Needs Reservation System

## Project Overview
A web-based reservation system for a local party rental business (karaoke equipment, tables, chairs, tent, and indoor venue). Clients browse items, book equipment/venue, add decorations, and manage reservations. Admins manage inventory, bookings, pricing, packages, analytics, promotions, and deliveries.

## Tech Stack
- **Framework:** Next.js 14+ (App Router)
- **UI:** React.js + Tailwind CSS + shadcn/ui
- **Backend/DB:** Convex (real-time database, serverless functions, file storage)
- **State Management:** React Context + Convex real-time queries (no external library)
- **Auth:** Email/Password (custom via Convex)
- **Payments:** Stripe
- **Email:** Resend
- **Calendar:** react-big-calendar or FullCalendar
- **Language:** TypeScript

## Project Structure
```
/app                    - Next.js App Router pages
  /(public)             - Public pages (landing, rentals, venue, decorations, packages)
  /(auth)               - Auth pages (login, register, forgot-password)
  /(protected)          - Client pages (book, bookings, profile)
  /(admin)              - Admin dashboard pages
/components
  /ui                   - shadcn/ui components
  /shared               - Shared components (Header, Footer, Navbar)
  /rentals              - Rental item components
  /venue                - Venue components
  /decorations          - Decoration components
  /packages             - Package components
  /booking              - Booking flow components
  /calendar             - Calendar components
  /admin                - Admin dashboard components
/convex                 - Convex backend (schema, queries, mutations, actions)
/lib                    - Utility functions, constants, validators, pricing logic
/contexts               - React Context providers (Auth, BookingCart)
/hooks                  - Custom React hooks
/types                  - TypeScript type definitions
```

## Business Rules
- **Inventory:** 3 karaoke units, 15 small tables, 15 large tables, ~90 chairs, 1 tent, 1 venue
- **Rental period:** 24 hours default, no half-day unless admin overrides
- **Delivery:** Always at 8:00 AM, pickup at 8:00 AM next day (or after last rental day)
- **Multi-day:** Allowed, price = daily rate x number of days
- **Delivery only** - no client pickup
- **Venue always includes 1 karaoke unit** (bundled in venue price)
- **When venue is booked:** Only 2 karaoke units available for equipment rental
- **Clients can book independently** - no requirement to include karaoke with other items
- **Admin controls all pricing** from the dashboard
- **Admin creates packages** (bundles of items + optional decorations)

## Roles
- `client` - Browses, books, manages their reservations
- `admin` - Manages everything (inventory, bookings, pricing, packages, analytics, promotions, delivery)

## Naming Conventions
- Use "client" (not "user" or "customer") when referring to end-users/customers
- Use "rental items" (not "equipment") for the catalog
- Use `camelCase` for variables and functions
- Use `PascalCase` for React components and types
- Use `kebab-case` for file names and routes

## Commands
- `npm run dev` - Start Next.js dev server
- `npx convex dev` - Start Convex dev server (run alongside Next.js)
- `npx convex deploy` - Deploy Convex to production
- `npm run build` - Build for production
- `npm run lint` - Run ESLint

## PRD Reference
Full PRD is at: `.claude/plans/ticklish-mapping-shamir.md`
