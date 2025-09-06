import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const listProducts = query({
  args: {
    categoryId: v.optional(v.id("categories")),
    searchQuery: v.optional(v.string()),
    location: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let products;

    if (args.searchQuery) {
      products = await ctx.db
        .query("products")
        .withSearchIndex("search_products", (q) => {
          let search = q.search("title", args.searchQuery!);
          if (args.categoryId) {
            search = search.eq("categoryId", args.categoryId);
          }
          if (args.location) {
            search = search.eq("location", args.location);
          }
          return search.eq("isAvailable", true);
        })
        .take(20);
    } else if (args.categoryId) {
      products = await ctx.db
        .query("products")
        .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId!))
        .filter((q) => q.eq(q.field("isAvailable"), true))
        .take(20);
    } else {
      products = await ctx.db
        .query("products")
        .withIndex("by_availability", (q) => q.eq("isAvailable", true))
        .take(20);
    }

    return Promise.all(
      products.map(async (product) => {
        const seller = await ctx.db.get(product.sellerId);
        const category = await ctx.db.get(product.categoryId);
        return {
          ...product,
          seller: seller ? { name: seller.name, email: seller.email } : null,
          category: category?.name || "Unknown",
        };
      })
    );
  },
});

export const getProduct = query({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);
    if (!product) return null;

    const seller = await ctx.db.get(product.sellerId);
    const category = await ctx.db.get(product.categoryId);

    return {
      ...product,
      seller: seller ? { 
        _id: seller._id,
        name: seller.name, 
        email: seller.email,
        image: seller.image 
      } : null,
      category: category?.name || "Unknown",
    };
  },
});

export const createProduct = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    price: v.number(),
    categoryId: v.id("categories"),
    images: v.array(v.string()),
    condition: v.union(v.literal("excellent"), v.literal("good"), v.literal("fair"), v.literal("poor")),
    location: v.string(),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.insert("products", {
      ...args,
      sellerId: userId,
      isAvailable: true,
    });
  },
});

export const getUserProducts = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const products = await ctx.db
      .query("products")
      .withIndex("by_seller", (q) => q.eq("sellerId", userId))
      .collect();

    return Promise.all(
      products.map(async (product) => {
        const category = await ctx.db.get(product.categoryId);
        return {
          ...product,
          category: category?.name || "Unknown",
        };
      })
    );
  },
});

export const toggleFavorite = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("favorites")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("productId"), args.productId))
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
      return false;
    } else {
      await ctx.db.insert("favorites", {
        userId,
        productId: args.productId,
      });
      return true;
    }
  },
});

export const getFavorites = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const favorites = await ctx.db
      .query("favorites")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    return Promise.all(
      favorites.map(async (fav) => {
        const product = await ctx.db.get(fav.productId);
        if (!product) return null;
        
        const category = await ctx.db.get(product.categoryId);
        return {
          ...product,
          category: category?.name || "Unknown",
        };
      })
    ).then(results => results.filter(Boolean));
  },
});
