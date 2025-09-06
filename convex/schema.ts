import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  categories: defineTable({
    name: v.string(),
    description: v.string(),
    icon: v.string(),
  }),

  products: defineTable({
    title: v.string(),
    description: v.string(),
    price: v.number(), // in rupees
    categoryId: v.id("categories"),
    sellerId: v.id("users"),
    images: v.array(v.string()), // URLs to images
    condition: v.union(v.literal("excellent"), v.literal("good"), v.literal("fair"), v.literal("poor")),
    location: v.string(), // Indian city/state
    isAvailable: v.boolean(),
    tags: v.array(v.string()),
  })
    .index("by_category", ["categoryId"])
    .index("by_seller", ["sellerId"])
    .index("by_availability", ["isAvailable"])
    .searchIndex("search_products", {
      searchField: "title",
      filterFields: ["categoryId", "isAvailable", "location"]
    }),

  conversations: defineTable({
    participants: v.array(v.id("users")),
    productId: v.optional(v.id("products")),
    lastMessageTime: v.number(),
    lastMessage: v.string(),
  })
    .index("by_participants", ["participants"])
    .index("by_product", ["productId"]),

  messages: defineTable({
    conversationId: v.id("conversations"),
    senderId: v.id("users"),
    content: v.string(),
    messageType: v.union(v.literal("text"), v.literal("image"), v.literal("offer")),
    offerAmount: v.optional(v.number()),
    isRead: v.boolean(),
  })
    .index("by_conversation", ["conversationId"])
    .index("by_sender", ["senderId"]),

  transactions: defineTable({
    buyerId: v.id("users"),
    sellerId: v.id("users"),
    productId: v.id("products"),
    amount: v.number(), // in rupees
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    paymentMethod: v.string(),
    shippingAddress: v.string(),
  })
    .index("by_buyer", ["buyerId"])
    .index("by_seller", ["sellerId"])
    .index("by_product", ["productId"]),

  favorites: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
  })
    .index("by_user", ["userId"])
    .index("by_product", ["productId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
