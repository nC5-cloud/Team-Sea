import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function UserProfile() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const userProducts = useQuery(api.products.getUserProducts);
  const favorites = useQuery(api.products.getFavorites);

  if (loggedInUser === undefined || userProducts === undefined || favorites === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center gap-4">
          {loggedInUser?.image ? (
            <img
              src={loggedInUser.image}
              alt={loggedInUser.name || 'User'}
              className="w-16 h-16 rounded-full"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-2xl">
              👤
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {loggedInUser?.name || 'User'}
            </h1>
            <p className="text-gray-600">{loggedInUser?.email}</p>
            <div className="flex gap-4 mt-2 text-sm text-gray-500">
              <span>{userProducts.length} products listed</span>
              <span>{favorites.length} favorites</span>
            </div>
          </div>
        </div>
      </div>

      {/* My Products */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">My Products</h2>
        {userProducts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">📦</div>
            <p>You haven't listed any products yet</p>
            <p className="text-sm">Start selling to help others find great deals!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {userProducts.map((product) => (
              <div key={product._id} className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="aspect-square bg-gray-200">
                  {product.images[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">
                    {product.title}
                  </h3>
                  <p className="text-lg font-bold text-green-600 mb-1">
                    ₹{product.price.toLocaleString('en-IN')}
                  </p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{product.category}</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      product.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {product.isAvailable ? 'Available' : 'Sold'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Favorites */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">My Favorites</h2>
        {favorites.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">♥️</div>
            <p>No favorites yet</p>
            <p className="text-sm">Heart products you're interested in to save them here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((product) => product && (
              <div key={product._id} className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="aspect-square bg-gray-200">
                  {product.images[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">
                    {product.title}
                  </h3>
                  <p className="text-lg font-bold text-green-600 mb-1">
                    ₹{product.price.toLocaleString('en-IN')}
                  </p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{product.category}</span>
                    <span>{product.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
