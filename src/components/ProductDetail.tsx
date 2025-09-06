import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { Id } from "../../convex/_generated/dataModel";

interface ProductDetailProps {
  productId: string;
  onBack: () => void;
}

export function ProductDetail({ productId, onBack }: ProductDetailProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showMessageForm, setShowMessageForm] = useState(false);
  const [message, setMessage] = useState("");
  const [offerAmount, setOfferAmount] = useState("");

  const product = useQuery(api.products.getProduct, { 
    productId: productId as Id<"products"> 
  });
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const sendMessage = useMutation(api.messages.sendMessage);
  const toggleFavorite = useMutation(api.products.toggleFavorite);

  const handleSendMessage = async (messageType: "text" | "offer") => {
    if (!product || !loggedInUser) return;

    try {
      await sendMessage({
        recipientId: product.seller!._id,
        productId: product._id,
        content: messageType === "offer" 
          ? `I'd like to offer ₹${offerAmount} for ${product.title}`
          : message,
        messageType,
        offerAmount: messageType === "offer" ? parseInt(offerAmount) : undefined,
      });
      
      setMessage("");
      setOfferAmount("");
      setShowMessageForm(false);
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!product) return;
    try {
      await toggleFavorite({ productId: product._id });
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  if (product === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900">Product not found</h2>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  const isOwner = loggedInUser?._id === product.seller?._id;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Back button */}
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-green-600 hover:text-green-700"
      >
        ← Back to products
      </button>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
              {product.images[selectedImageIndex] ? (
                <img
                  src={product.images[selectedImageIndex]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  No Image Available
                </div>
              )}
            </div>
            
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 ${
                      selectedImageIndex === index ? 'border-green-500' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-3xl font-bold text-gray-900">{product.title}</h1>
                {!isOwner && (
                  <button
                    onClick={handleToggleFavorite}
                    className="p-2 text-gray-400 hover:text-red-500"
                  >
                    ♥
                  </button>
                )}
              </div>
              
              <div className="flex items-center gap-4 mb-4">
                <span className="text-4xl font-bold text-green-600">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  product.condition === 'excellent' ? 'bg-green-100 text-green-800' :
                  product.condition === 'good' ? 'bg-blue-100 text-blue-800' :
                  product.condition === 'fair' ? 'bg-yellow-100 text-yellow-800' : 
                  'bg-red-100 text-red-800'
                }`}>
                  {product.condition} condition
                </span>
              </div>

              <div className="flex items-center gap-6 text-sm text-gray-600 mb-6">
                <div className="flex items-center gap-1">
                  <span>📍</span>
                  {product.location}
                </div>
                <div className="flex items-center gap-1">
                  <span>🏷️</span>
                  {product.category}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
              <p className="text-gray-700 leading-relaxed">{product.description}</p>
            </div>

            {product.tags.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Seller info */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Seller Information</h3>
              <div className="flex items-center gap-3">
                {product.seller?.image ? (
                  <img
                    src={product.seller.image}
                    alt={product.seller.name || 'Seller'}
                    className="w-12 h-12 rounded-full"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                    👤
                  </div>
                )}
                <div>
                  <div className="font-medium text-gray-900">
                    {product.seller?.name || 'Unknown Seller'}
                  </div>
                  <div className="text-sm text-gray-500">
                    {product.seller?.email}
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            {!isOwner && loggedInUser && (
              <div className="space-y-3">
                <button
                  onClick={() => setShowMessageForm(!showMessageForm)}
                  className="w-full px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
                >
                  💬 Contact Seller
                </button>
                
                {showMessageForm && (
                  <div className="space-y-3 p-4 bg-gray-50 rounded-md">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowMessageForm(false)}
                        className="px-3 py-1 text-sm bg-gray-200 rounded"
                      >
                        Message
                      </button>
                      <button
                        onClick={() => setShowMessageForm(false)}
                        className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded"
                      >
                        Make Offer
                      </button>
                    </div>
                    
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type your message..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                      rows={3}
                    />
                    
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={offerAmount}
                        onChange={(e) => setOfferAmount(e.target.value)}
                        placeholder="Offer amount (₹)"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                      />
                      <button
                        onClick={() => handleSendMessage("offer")}
                        disabled={!offerAmount}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                      >
                        Send Offer
                      </button>
                    </div>
                    
                    <button
                      onClick={() => handleSendMessage("text")}
                      disabled={!message}
                      className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                    >
                      Send Message
                    </button>
                  </div>
                )}
              </div>
            )}

            {isOwner && (
              <div className="p-4 bg-blue-50 rounded-md">
                <p className="text-blue-800 font-medium">This is your product listing</p>
                <p className="text-blue-600 text-sm">You can manage it from your profile</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
