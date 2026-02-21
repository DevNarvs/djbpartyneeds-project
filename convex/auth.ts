import { v } from "convex/values";
import { action } from "./_generated/server";

// Use Convex action for password hashing since bcrypt requires Node.js runtime
export const hashPassword = action({
  args: { password: v.string() },
  handler: async (_, args) => {
    // Dynamic import to use bcryptjs in Node.js action runtime
    const bcrypt = await import("bcryptjs");
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(args.password, salt);
    return hash;
  },
});

export const verifyPassword = action({
  args: { password: v.string(), hash: v.string() },
  handler: async (_, args) => {
    const bcrypt = await import("bcryptjs");
    return await bcrypt.compare(args.password, args.hash);
  },
});

export function generateSessionToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join(
    ""
  );
}

export function generateResetToken(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join(
    ""
  );
}

// Session expires in 7 days
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

// Reset token expires in 1 hour
export const RESET_TOKEN_DURATION_MS = 60 * 60 * 1000;
