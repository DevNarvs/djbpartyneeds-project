/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as analytics from "../analytics.js";
import type * as auth from "../auth.js";
import type * as availability from "../availability.js";
import type * as bookings from "../bookings.js";
import type * as clients from "../clients.js";
import type * as crons from "../crons.js";
import type * as decorations from "../decorations.js";
import type * as emails from "../emails.js";
import type * as packages from "../packages.js";
import type * as payments from "../payments.js";
import type * as promotions from "../promotions.js";
import type * as rentalItems from "../rentalItems.js";
import type * as seed from "../seed.js";
import type * as settings from "../settings.js";
import type * as storage from "../storage.js";
import type * as users from "../users.js";
import type * as venue from "../venue.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  analytics: typeof analytics;
  auth: typeof auth;
  availability: typeof availability;
  bookings: typeof bookings;
  clients: typeof clients;
  crons: typeof crons;
  decorations: typeof decorations;
  emails: typeof emails;
  packages: typeof packages;
  payments: typeof payments;
  promotions: typeof promotions;
  rentalItems: typeof rentalItems;
  seed: typeof seed;
  settings: typeof settings;
  storage: typeof storage;
  users: typeof users;
  venue: typeof venue;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
