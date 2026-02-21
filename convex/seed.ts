import { mutation } from "./_generated/server";

export const seedRentalItems = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("rentalItems").first();
    if (existing) {
      return { message: "Rental items already seeded" };
    }

    const now = Date.now();

    const items = [
      {
        name: "Karaoke Set",
        description:
          "Complete karaoke set with microphone, speaker, and screen. Perfect for any party or celebration.",
        category: "karaoke" as const,
        images: [],
        pricePerDay: 1500,
        totalStock: 3,
        specifications: "Includes 2 wireless microphones, Bluetooth speaker, 15-inch screen, song library",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Small Table",
        description: "Compact table suitable for small gatherings and side setups.",
        category: "table_small" as const,
        images: [],
        pricePerDay: 200,
        totalStock: 15,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Large Table",
        description: "Spacious table ideal for main dining setups and larger events.",
        category: "table_large" as const,
        images: [],
        pricePerDay: 350,
        totalStock: 15,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Chair",
        description: "Comfortable folding chair with cushioned seat for event seating.",
        category: "chair" as const,
        images: [],
        pricePerDay: 50,
        totalStock: 90,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: "Tent",
        description:
          "Large outdoor tent providing shade and weather protection for outdoor events.",
        category: "tent" as const,
        images: [],
        pricePerDay: 3000,
        totalStock: 1,
        specifications: "10m x 10m canopy, waterproof material, includes setup",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ];

    for (const item of items) {
      await ctx.db.insert("rentalItems", item);
    }

    return { message: "Rental items seeded successfully" };
  },
});

export const seedVenue = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("venue").first();
    if (existing) {
      return { message: "Venue already seeded" };
    }

    const now = Date.now();

    await ctx.db.insert("venue", {
      name: "DJB Function Hall",
      description:
        "Our spacious indoor function hall is perfect for birthdays, weddings, corporate events, and celebrations of all kinds. Booking includes 1 karaoke unit.",
      images: [],
      capacity: 100,
      pricePerDay: 5000,
      amenities: [
        "Air Conditioning",
        "Sound System",
        "Karaoke (included)",
        "Restroom",
        "Parking",
        "Tables & Chairs (basic setup)",
        "Kitchen Access",
      ],
      address: "DJB Party Needs Function Hall",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    return { message: "Venue seeded successfully" };
  },
});

export const seedSettings = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("settings").first();
    if (existing) {
      return { message: "Settings already seeded" };
    }

    const now = Date.now();

    const defaultSettings = [
      { key: "deliveryFee", value: "500" },
      { key: "businessName", value: "DJB Party Needs" },
      { key: "businessAddress", value: "" },
      { key: "businessPhone", value: "" },
      { key: "businessEmail", value: "" },
      { key: "defaultRentalHours", value: "24" },
    ];

    for (const setting of defaultSettings) {
      await ctx.db.insert("settings", {
        ...setting,
        updatedAt: now,
      });
    }

    return { message: "Settings seeded successfully" };
  },
});
