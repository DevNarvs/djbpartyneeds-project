import { v } from "convex/values";
import { mutation, query, action } from "./_generated/server";
import { api } from "./_generated/api";
import {
  generateSessionToken,
  generateResetToken,
  SESSION_DURATION_MS,
  RESET_TOKEN_DURATION_MS,
} from "./auth";

// ============ QUERIES ============

export const getCurrentUser = query({
  args: { sessionToken: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.sessionToken) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();

    if (!user) return null;

    // Check session expiry
    if (user.sessionExpiresAt && user.sessionExpiresAt < Date.now()) {
      return null;
    }

    // Return user without sensitive fields
    return {
      _id: user._id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      address: user.address,
      role: user.role,
      createdAt: user.createdAt,
    };
  },
});

export const getUserByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .first();
  },
});

// ============ MUTATIONS ============

export const createUser = mutation({
  args: {
    email: v.string(),
    passwordHash: v.string(),
    fullName: v.string(),
    phone: v.string(),
    address: v.string(),
    role: v.optional(v.union(v.literal("client"), v.literal("admin"))),
  },
  handler: async (ctx, args) => {
    // Check email uniqueness
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .first();

    if (existing) {
      throw new Error("An account with this email already exists");
    }

    const now = Date.now();
    const sessionToken = generateSessionToken();

    const userId = await ctx.db.insert("users", {
      email: args.email.toLowerCase(),
      passwordHash: args.passwordHash,
      fullName: args.fullName,
      phone: args.phone,
      address: args.address,
      role: args.role ?? "client",
      sessionToken,
      sessionExpiresAt: now + SESSION_DURATION_MS,
      createdAt: now,
      updatedAt: now,
    });

    return { userId, sessionToken };
  },
});

export const setSessionToken = mutation({
  args: {
    userId: v.id("users"),
    sessionToken: v.string(),
    expiresAt: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      sessionToken: args.sessionToken,
      sessionExpiresAt: args.expiresAt,
      updatedAt: Date.now(),
    });
  },
});

export const clearSession = mutation({
  args: { sessionToken: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();

    if (user) {
      await ctx.db.patch(user._id, {
        sessionToken: undefined,
        sessionExpiresAt: undefined,
        updatedAt: Date.now(),
      });
    }
  },
});

export const setResetToken = mutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .first();

    if (!user) {
      // Don't reveal whether email exists
      return { success: true };
    }

    const resetToken = generateResetToken();
    const now = Date.now();

    await ctx.db.patch(user._id, {
      resetToken,
      resetTokenExpiresAt: now + RESET_TOKEN_DURATION_MS,
      updatedAt: now,
    });

    // TODO: Send password reset email with reset link
    // This mutation returns resetToken - the calling action should trigger:
    // await ctx.runAction(api.emails.sendPasswordReset, {
    //   to: user.email,
    //   resetLink: `${NEXT_PUBLIC_APP_URL}/auth/forgot-password?token=${resetToken}`,
    // });

    return { success: true, resetToken, email: user.email };
  },
});

export const resetPassword = mutation({
  args: {
    resetToken: v.string(),
    newPasswordHash: v.string(),
  },
  handler: async (ctx, args) => {
    // Find user with this reset token
    const users = await ctx.db.query("users").collect();
    const user = users.find((u) => u.resetToken === args.resetToken);

    if (!user) {
      throw new Error("Invalid or expired reset token");
    }

    if (user.resetTokenExpiresAt && user.resetTokenExpiresAt < Date.now()) {
      throw new Error("Reset token has expired");
    }

    const now = Date.now();
    await ctx.db.patch(user._id, {
      passwordHash: args.newPasswordHash,
      resetToken: undefined,
      resetTokenExpiresAt: undefined,
      sessionToken: undefined,
      sessionExpiresAt: undefined,
      updatedAt: now,
    });

    return { success: true };
  },
});

// ============ ACTIONS (for bcrypt operations) ============

export const register = action({
  args: {
    email: v.string(),
    password: v.string(),
    fullName: v.string(),
    phone: v.string(),
    address: v.string(),
  },
  handler: async (ctx, args): Promise<{ userId: string; sessionToken: string }> => {
    // Hash password
    const passwordHash: string = await ctx.runAction(api.auth.hashPassword, {
      password: args.password,
    });

    // Create user
    const result = await ctx.runMutation(api.users.createUser, {
      email: args.email,
      passwordHash,
      fullName: args.fullName,
      phone: args.phone,
      address: args.address,
    });

    // TODO: Send welcome email after successful registration
    // await ctx.runAction(api.emails.sendWelcomeEmail, {
    //   to: args.email,
    //   clientName: args.fullName,
    // });

    return result;
  },
});

export const login = action({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args): Promise<{ sessionToken: string; user: { _id: string; email: string; fullName: string; role: string } }> => {
    // Get user by email
    const user: any = await ctx.runQuery(api.users.getUserByEmail, {
      email: args.email,
    });

    if (!user) {
      throw new Error("Invalid email or password");
    }

    // Verify password
    const isValid = await ctx.runAction(api.auth.verifyPassword, {
      password: args.password,
      hash: user.passwordHash,
    });

    if (!isValid) {
      throw new Error("Invalid email or password");
    }

    // Create session
    const sessionToken = generateSessionToken();
    const now = Date.now();

    await ctx.runMutation(api.users.setSessionToken, {
      userId: user._id,
      sessionToken,
      expiresAt: now + SESSION_DURATION_MS,
    });

    return {
      sessionToken,
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  },
});

export const seedAdmin = action({
  args: {
    email: v.string(),
    password: v.string(),
    fullName: v.string(),
  },
  handler: async (ctx, args): Promise<{ userId: string; sessionToken: string }> => {
    // Hash password
    const passwordHash: string = await ctx.runAction(api.auth.hashPassword, {
      password: args.password,
    });

    // Create admin user
    const result = await ctx.runMutation(api.users.createUser, {
      email: args.email,
      passwordHash,
      fullName: args.fullName,
      phone: "",
      address: "",
      role: "admin",
    });

    return result;
  },
});

// ============ PROFILE UPDATE ============

export const updateProfile = mutation({
  args: {
    sessionToken: v.string(),
    userId: v.id("users"),
    fullName: v.optional(v.string()),
    phone: v.optional(v.string()),
    address: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Verify session
    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();

    if (!user) {
      throw new Error("Not authenticated");
    }

    // Users can only update their own profile (unless admin)
    if (user._id !== args.userId && user.role !== "admin") {
      throw new Error("Unauthorized");
    }

    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    if (args.fullName !== undefined) updates.fullName = args.fullName;
    if (args.phone !== undefined) updates.phone = args.phone;
    if (args.address !== undefined) updates.address = args.address;

    await ctx.db.patch(args.userId, updates);
    return { success: true };
  },
});
