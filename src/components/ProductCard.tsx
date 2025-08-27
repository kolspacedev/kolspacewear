'use client';

import { useState } from 'react';
import { ShoppingCart, Plus, Minus } from 'lucide-react';
import toast from 'react-hot-toast';

interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string;
  image: string | null;
  stock: number | null;
}

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export default function ProductCard({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  const addToCart = async () => {
    setIsAdding(true);
    
    try {
      const existingCart = JSON.parse(localStorage.getItem('cart') || '[]') as CartItem[];
      const existingItem = existingCart.find(item => item.id === product.id);

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        existingCart.push({
          id: product.id,
          name: product.name,
          price: parseFloat(product.price),
          quantity,
          image: product.image || undefined,
        });
      }

      localStorage.setItem('cart', JSON.stringify(existingCart));
      toast.success('Added to cart successfully!');
      
      // Dispatch custom event to update navbar cart count
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      toast.error('Failed to add item to cart');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="card overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="aspect-square overflow-hidden bg-gray-100">
        <img
          src={product.image || 'https://via.placeholder.com/300x300?text=No+Image'}
          alt={product.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        />
      </div>
      
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {product.description || 'No description available'}
        </p>
        
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold text-blue-600">
            RM {parseFloat(product.price).toFixed(2)}
          </span>
          <span className="text-sm text-gray-500">
            Stock: {product.stock || 0}
          </span>
        </div>

        <div className="flex items-center space-x-3 mb-4">
          <span className="text-sm font-medium">Qty:</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
              disabled={quantity <= 1}
            >
              <Minus size={16} />
            </button>
            <span className="w-8 text-center font-medium">{quantity}</span>
            <button
              onClick={() => setQuantity(Math.min(product.stock || 10, quantity + 1))}
              className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
              disabled={quantity >= (product.stock || 10)}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        <button
          onClick={addToCart}
          disabled={isAdding || (product.stock || 0) <= 0}
          className={`w-full py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${
            isAdding || (product.stock || 0) <= 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          <ShoppingCart size={18} />
          <span>{isAdding ? 'Adding...' : 'Add to Cart'}</span>
        </button>
      </div>
    </div>
  );
}