import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listCategories = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("categories").collect();
  },
});

export const seedCategories = mutation({
  args: {},
  handler: async (ctx) => {
    const categories = [
      {
        name: "Electronics",
        description: "Smartphones, laptops, tablets, and gadgets",
        icon: "📱"
      },
      {
        name: "Fashion",
        description: "Clothing, shoes, accessories, and jewelry",
        icon: "👗"
      },
      {
        name: "Home & Garden",
        description: "Furniture, decor, appliances, and garden tools",
        icon: "🏠"
      },
      {
        name: "Books & Media",
        description: "Books, DVDs, CDs, and educational materials",
        icon: "📚"
      },
      {
        name: "Sports & Fitness",
        description: "Exercise equipment, sports gear, and outdoor items",
        icon: "⚽"
      },
      {
        name: "Toys & Games",
        description: "Children's toys, board games, and collectibles",
        icon: "🧸"
      },
      {
        name: "Vehicles",
        description: "Cars, bikes, scooters, and auto parts",
        icon: "🚗"
      },
      {
        name: "Art & Crafts",
        description: "Artwork, craft supplies, and handmade items",
        icon: "🎨"
      }
    ];

    for (const category of categories) {
      const existing = await ctx.db
        .query("categories")
        .filter((q) => q.eq(q.field("name"), category.name))
        .unique();
      
      if (!existing) {
        await ctx.db.insert("categories", category);
      }
    }
  },
});
