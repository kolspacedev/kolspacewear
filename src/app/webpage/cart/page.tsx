'use client';

import { useState, useEffect } from 'react';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ProductGrid from '@/components/ProductGrid';
import toast from 'react-hot-toast';

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  image?: string;
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [featured, setFeatured] = useState<Product[]>([]);

  useEffect(() => {
    loadCartItems();
    loadFeatured();
  }, []);

  const loadCartItems = () => {
    const items = JSON.parse(localStorage.getItem('cart') || '[]');
    // ✅ Normalize price & quantity as numbers
    const normalized: CartItem[] = items.map((item: any) => ({
      ...item,
      price: Number(item.price),
      quantity: Number(item.quantity),
    }));
    setCartItems(normalized);
    setIsLoading(false);
  };

  const loadFeatured = async () => {
    try {
      const res = await fetch('/api/products?featured=true');
      const data = await res.json();
      setFeatured(data);
    } catch (err) {
      console.error('Failed to load featured products', err);
    }
  };

  const updateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity <= 0) return;

    const updatedItems = cartItems.map(item =>
      item.id === id ? { ...item, quantity: newQuantity } : item
    );
    setCartItems(updatedItems);
    localStorage.setItem('cart', JSON.stringify(updatedItems));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const removeItem = (id: number) => {
    const updatedItems = cartItems.filter(item => item.id !== id);
    setCartItems(updatedItems);
    localStorage.setItem('cart', JSON.stringify(updatedItems));
    window.dispatchEvent(new Event('cartUpdated'));
    toast.success('Item removed from cart');
  };

  const getTotalPrice = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8 mt-20 border-t-2">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-600 mb-2">
              Your cart is empty
            </h2>
            <p className="text-gray-500 mb-8">Add some products to get started</p>
            <Link href="/" className="btn-primary">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Cart Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2">
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="card p-4">
                      <div className="flex items-center space-x-4">
                        <img
                          src={item.image || 'https://via.placeholder.com/80x80'}
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {item.name}
                          </h3>
                          {/* ✅ No more error here */}
                          <p className="text-blue-600 font-medium">
                            RM {item.price.toFixed(2)}
                          </p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                            disabled={item.quantity <= 1}
                          >
                            <Minus size={16} />
                          </button>
                          <span className="w-8 text-center font-medium">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                        <div className="text-lg font-semibold text-gray-900 min-w-[80px] text-right">
                          RM {(item.price * item.quantity).toFixed(2)}
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cart Summary */}
              <div className="lg:col-span-1">
                <div className="card p-6 sticky top-24">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Order Summary
                  </h2>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-gray-600">
                      <span>Items ({getTotalItems()})</span>
                      <span>RM {getTotalPrice().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      <span>FREE</span>
                    </div>
                    <hr />
                    <div className="flex justify-between text-lg font-semibold text-gray-900">
                      <span>Total</span>
                      <span>RM {getTotalPrice().toFixed(2)}</span>
                    </div>
                  </div>

                  <Link
                    href="/checkout"
                    className="w-full inline-flex items-center justify-center px-6 py-3 
                              rounded-xl bg-blue-600 text-white font-medium shadow-md 
                              hover:bg-blue-700 hover:shadow-lg transition-all duration-200"
                  >
                    Proceed to Checkout
                  </Link>

                  <Link
                    href="/"
                    className="w-full inline-flex items-center justify-center px-6 py-3 mt-3
                              rounded-xl border border-gray-300 text-gray-700 font-medium 
                              bg-white shadow-sm hover:bg-gray-50 hover:shadow-md 
                              transition-all duration-200"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>

            {/* Featured Products Section */}
            {featured.length > 0 && (
              <div className="mt-16 border-t pt-12">
                <h2 className="text-2xl font-bold mb-6">You may also like</h2>
                <ProductGrid products={featured} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
