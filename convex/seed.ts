import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const seedProducts = mutation({
  args: {},
  handler: async (ctx) => {
    // First, get categories
    const categories = await ctx.db.query("categories").collect();
    if (categories.length === 0) {
      throw new Error("Please seed categories first");
    }

    const electronicsCategory = categories.find(c => c.name === "Electronics");
    const fashionCategory = categories.find(c => c.name === "Fashion");
    const homeCategory = categories.find(c => c.name === "Home & Garden");
    const booksCategory = categories.find(c => c.name === "Books & Media");
    const sportsCategory = categories.find(c => c.name === "Sports & Fitness");
    const toysCategory = categories.find(c => c.name === "Toys & Games");

    // Get first user as seller (you'll need to be logged in)
    const users = await ctx.db.query("users").take(1);
    if (users.length === 0) {
      throw new Error("Please log in first to create sample products");
    }
    const sellerId = users[0]._id;

    const sampleProducts = [
      // Electronics
      {
        title: "iPhone 12 Pro - Excellent Condition",
        description: "Barely used iPhone 12 Pro in Pacific Blue. Includes original box, charger, and screen protector already applied. Battery health at 95%. Perfect for someone looking for a premium phone at a great price.",
        price: 45000,
        categoryId: electronicsCategory!._id,
        sellerId,
        images: ["https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500"],
        condition: "excellent" as const,
        location: "Mumbai, Maharashtra",
        tags: ["smartphone", "apple", "ios", "camera"],
      },
      {
        title: "MacBook Air M1 - Like New",
        description: "2020 MacBook Air with M1 chip, 8GB RAM, 256GB SSD. Used for light work only. Comes with original charger and box. No scratches or dents. Perfect for students or professionals.",
        price: 75000,
        categoryId: electronicsCategory!._id,
        sellerId,
        images: ["https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500"],
        condition: "excellent" as const,
        location: "Bangalore, Karnataka",
        tags: ["laptop", "apple", "macbook", "m1"],
      },
      {
        title: "Samsung 55\" 4K Smart TV",
        description: "Crystal UHD 4K Smart TV with Tizen OS. Great picture quality and smart features. Selling due to relocation. Includes remote and wall mount bracket.",
        price: 35000,
        categoryId: electronicsCategory!._id,
        sellerId,
        images: ["https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500"],
        condition: "good" as const,
        location: "Delhi, Delhi",
        tags: ["tv", "samsung", "4k", "smart"],
      },

      // Fashion
      {
        title: "Designer Saree Collection - Silk",
        description: "Beautiful collection of 5 silk sarees in different colors. Worn only once each for special occasions. Perfect for weddings and festivals. All are dry cleaned and ready to wear.",
        price: 8000,
        categoryId: fashionCategory!._id,
        sellerId,
        images: ["https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=500"],
        condition: "excellent" as const,
        location: "Chennai, Tamil Nadu",
        tags: ["saree", "silk", "traditional", "wedding"],
      },
      {
        title: "Branded Leather Jacket - Zara",
        description: "Genuine leather jacket from Zara in black. Size M. Worn a few times only. Perfect for winter and gives a stylish look. No tears or damage.",
        price: 3500,
        categoryId: fashionCategory!._id,
        sellerId,
        images: ["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500"],
        condition: "good" as const,
        location: "Pune, Maharashtra",
        tags: ["jacket", "leather", "zara", "winter"],
      },

      // Home & Garden
      {
        title: "Wooden Dining Table Set - 6 Seater",
        description: "Solid wood dining table with 6 chairs. Perfect for family dining. Well maintained with minor usage marks. Selling due to home downsizing. Buyer needs to arrange pickup.",
        price: 15000,
        categoryId: homeCategory!._id,
        sellerId,
        images: ["https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500"],
        condition: "good" as const,
        location: "Hyderabad, Telangana",
        tags: ["furniture", "dining", "wood", "table"],
      },
      {
        title: "LG Washing Machine - Front Load",
        description: "7kg front loading washing machine. Excellent working condition. Energy efficient with multiple wash programs. Selling due to relocation. 2 years old with warranty remaining.",
        price: 25000,
        categoryId: homeCategory!._id,
        sellerId,
        images: ["https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=500"],
        condition: "excellent" as const,
        location: "Kolkata, West Bengal",
        tags: ["appliance", "washing machine", "lg", "front load"],
      },

      // Books & Media
      {
        title: "Engineering Textbook Collection",
        description: "Complete set of Computer Science engineering books for all 4 years. Includes programming, algorithms, database, and networking books. All in good condition with minimal highlighting.",
        price: 5000,
        categoryId: booksCategory!._id,
        sellerId,
        images: ["https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500"],
        condition: "good" as const,
        location: "Jaipur, Rajasthan",
        tags: ["books", "engineering", "computer science", "textbooks"],
      },

      // Sports & Fitness
      {
        title: "Home Gym Equipment Set",
        description: "Complete home gym setup including dumbbells (5kg to 20kg), resistance bands, yoga mat, and workout bench. Perfect for home workouts. Selling due to space constraints.",
        price: 12000,
        categoryId: sportsCategory!._id,
        sellerId,
        images: ["https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500"],
        condition: "good" as const,
        location: "Ahmedabad, Gujarat",
        tags: ["fitness", "gym", "dumbbells", "workout"],
      },

      // Toys & Games
      {
        title: "LEGO Architecture Collection",
        description: "Collection of 3 LEGO Architecture sets - Taj Mahal, Statue of Liberty, and Eiffel Tower. All complete with instruction manuals. Great for display or gifting.",
        price: 8500,
        categoryId: toysCategory!._id,
        sellerId,
        images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500"],
        condition: "excellent" as const,
        location: "Chandigarh, Punjab",
        tags: ["lego", "architecture", "collectible", "building"],
      },
    ];

    for (const product of sampleProducts) {
      const existing = await ctx.db
        .query("products")
        .filter((q) => q.eq(q.field("title"), product.title))
        .unique();
      
      if (!existing) {
        await ctx.db.insert("products", {
          ...product,
          isAvailable: true,
        });
      }
    }

    return "Sample products created successfully!";
  },
});
