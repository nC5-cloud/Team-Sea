import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState } from "react";
import { ProductList } from "./components/ProductList";
import { ProductDetail } from "./components/ProductDetail";
import { Messages } from "./components/Messages";
import { UserProfile } from "./components/UserProfile";
import { CreateProduct } from "./components/CreateProduct";

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'messages' | 'profile' | 'sell'>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 
              className="text-2xl font-bold text-green-600 cursor-pointer flex items-center gap-2"
              onClick={() => {
                setCurrentView('home');
                setSelectedProductId(null);
              }}
            >
              🌱 EcoFinds
            </h1>
            <span className="text-sm text-gray-500">Sustainable Second-Hand Marketplace</span>
          </div>
          
          <Authenticated>
            <nav className="flex items-center gap-4">
              <button
                onClick={() => setCurrentView('home')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  currentView === 'home' ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:text-green-600'
                }`}
              >
                Browse
              </button>
              <button
                onClick={() => setCurrentView('sell')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  currentView === 'sell' ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:text-green-600'
                }`}
              >
                Sell
              </button>
              <button
                onClick={() => setCurrentView('messages')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  currentView === 'messages' ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:text-green-600'
                }`}
              >
                Messages
              </button>
              <button
                onClick={() => setCurrentView('profile')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  currentView === 'profile' ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:text-green-600'
                }`}
              >
                Profile
              </button>
              <SignOutButton />
            </nav>
          </Authenticated>
          
          <Unauthenticated>
            <div className="text-green-600 font-medium">Sign in to start trading</div>
          </Unauthenticated>
        </div>
      </header>

      <main className="flex-1">
        <Content 
          currentView={currentView}
          selectedProductId={selectedProductId}
          setSelectedProductId={setSelectedProductId}
          setCurrentView={setCurrentView}
        />
      </main>
      
      <Toaster />
    </div>
  );
}

function Content({ 
  currentView, 
  selectedProductId, 
  setSelectedProductId, 
  setCurrentView 
}: {
  currentView: string;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  setCurrentView: (view: 'home' | 'messages' | 'profile' | 'sell') => void;
}) {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Authenticated>
        {selectedProductId ? (
          <ProductDetail 
            productId={selectedProductId} 
            onBack={() => setSelectedProductId(null)}
          />
        ) : (
          <>
            {currentView === 'home' && (
              <ProductList onSelectProduct={setSelectedProductId} />
            )}
            {currentView === 'messages' && <Messages />}
            {currentView === 'profile' && <UserProfile />}
            {currentView === 'sell' && (
              <CreateProduct onSuccess={() => setCurrentView('home')} />
            )}
          </>
        )}
      </Authenticated>

      <Unauthenticated>
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to EcoFinds
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              India's premier sustainable second-hand marketplace. Buy and sell pre-loved items while helping the environment.
            </p>
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-500 mb-8">
              <div className="flex items-center gap-2">
                <span className="text-green-600">♻️</span>
                Eco-friendly trading
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-600">💬</span>
                Direct messaging
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-600">🇮🇳</span>
                All India delivery
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-600">₹</span>
                Best prices
              </div>
            </div>
          </div>
          <SignInForm />
        </div>
      </Unauthenticated>
    </div>
  );
}
