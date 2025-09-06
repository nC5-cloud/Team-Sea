import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getConversations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const conversations = await ctx.db
      .query("conversations")
      .withIndex("by_participants", (q) => q.eq("participants", [userId]))
      .collect();

    return Promise.all(
      conversations.map(async (conv) => {
        const otherUserId = conv.participants.find(id => id !== userId);
        const otherUser = otherUserId ? await ctx.db.get(otherUserId) : null;
        const product = conv.productId ? await ctx.db.get(conv.productId) : null;

        return {
          ...conv,
          otherUser: otherUser ? {
            _id: otherUser._id,
            name: otherUser.name,
            email: otherUser.email,
            image: otherUser.image
          } : null,
          product: product ? {
            _id: product._id,
            title: product.title,
            price: product.price,
            images: product.images
          } : null,
        };
      })
    );
  },
});

export const getMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation || !conversation.participants.includes(userId)) {
      throw new Error("Not authorized to view this conversation");
    }

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
      .order("asc")
      .collect();

    return Promise.all(
      messages.map(async (message) => {
        const sender = await ctx.db.get(message.senderId);
        return {
          ...message,
          sender: sender ? {
            _id: sender._id,
            name: sender.name,
            image: sender.image
          } : null,
        };
      })
    );
  },
});

export const sendMessage = mutation({
  args: {
    conversationId: v.optional(v.id("conversations")),
    recipientId: v.optional(v.id("users")),
    productId: v.optional(v.id("products")),
    content: v.string(),
    messageType: v.union(v.literal("text"), v.literal("image"), v.literal("offer")),
    offerAmount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    let conversationId = args.conversationId;

    // Create new conversation if needed
    if (!conversationId && args.recipientId) {
      const participants = [userId, args.recipientId].sort();
      
      // Check if conversation already exists
      const existingConv = await ctx.db
        .query("conversations")
        .filter((q) => 
          q.and(
            q.eq(q.field("participants"), participants),
            args.productId ? q.eq(q.field("productId"), args.productId) : q.eq(q.field("productId"), undefined)
          )
        )
        .unique();

      if (existingConv) {
        conversationId = existingConv._id;
      } else {
        conversationId = await ctx.db.insert("conversations", {
          participants,
          productId: args.productId,
          lastMessageTime: Date.now(),
          lastMessage: args.content,
        });
      }
    }

    if (!conversationId) {
      throw new Error("No conversation specified");
    }

    // Send the message
    await ctx.db.insert("messages", {
      conversationId,
      senderId: userId,
      content: args.content,
      messageType: args.messageType,
      offerAmount: args.offerAmount,
      isRead: false,
    });

    // Update conversation
    await ctx.db.patch(conversationId, {
      lastMessageTime: Date.now(),
      lastMessage: args.content,
    });

    return conversationId;
  },
});

export const markMessagesAsRead = mutation({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
      .filter((q) => q.and(
        q.neq(q.field("senderId"), userId),
        q.eq(q.field("isRead"), false)
      ))
      .collect();

    for (const message of messages) {
      await ctx.db.patch(message._id, { isRead: true });
    }
  },
});
