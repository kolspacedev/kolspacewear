"use client";

import { useState, useEffect } from "react";
import { ShoppingCart, Heart, Share2, Truck, Shield, RotateCcw } from "lucide-react";
import { useCart } from "@/db/CartContext";

// Product interface
interface Product {
  id: number;
  name: string;
  price: number;
  description?: string;
  category?: string;
  fit?: string;
  material?: string;
  weight?: number;
  stock?: number;
  image: string;
  gallery?: string[] | string;
  sizes?: string[];
  createdAt: string;
  preOrderClose?: string;
}

function isNew(createdAt: string): boolean {
  const now = new Date();
  const productDate = new Date(createdAt);
  const diffDays = (now.getTime() - productDate.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= 3;
}

function useCountdown(closeDate?: string) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    if (!closeDate) return;

    const update = () => {
      const now = new Date().getTime();
      const end = new Date(closeDate).getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft("Pre-order closed");
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [closeDate]);

  return timeLeft;
}

export default function ProductDetail({ product }: { product: any }) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [isWishlisted, setIsWishlisted] = useState<boolean>(false);

  // Process gallery images
  const gallery: string[] = Array.isArray(product.gallery)
    ? product.gallery
    : typeof product.gallery === "string"
    ? JSON.parse(product.gallery)
    : [];

  const allImages = [product.image, ...gallery].filter(Boolean);
  const [mainImage, setMainImage] = useState(allImages[0] || "/placeholder.png");

  const countdown = product.preOrderClose ? useCountdown(product.preOrderClose) : "";
  const formattedCloseDate = product.preOrderClose
    ? new Date(product.preOrderClose).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : null;

  const handleAddToCart = () => {
    if (product.sizes && product.sizes.length > 0 && !selectedSize) return;
    addToCart({
      id: product.id.toString(),
      name: product.name,
      price: parseFloat(product.price),
      size: selectedSize || undefined,
      image: product.image,
      quantity: 1,
    });
  };

  const isPreOrderClosed = countdown === "Pre-order closed";
  const isOutOfStock = product.stock !== undefined && product.stock <= 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-0">
            
            {/* Left: Image Gallery */}
            <div className="p-8">
              <div className="sticky top-8">
                <div className="relative mb-6">
                  <img
                    src={mainImage}
                    alt={product.name}
                    className="w-full h-[500px] object-cover rounded-2xl"
                  />
                  
                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {isNew(product.createdAt) && (
                      <span className="bg-emerald-500 text-white text-xs font-medium px-3 py-1 rounded-full shadow-lg">
                        New
                      </span>
                    )}
                    {isOutOfStock && (
                      <span className="bg-red-500 text-white text-xs font-medium px-3 py-1 rounded-full shadow-lg">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="absolute top-4 right-4 flex flex-col gap-2">
                    <button 
                      onClick={() => setIsWishlisted(!isWishlisted)}
                      className={`p-2 rounded-full shadow-lg transition-all ${
                        isWishlisted 
                          ? 'bg-red-500 text-white' 
                          : 'bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                    </button>
                    <button className="p-2 bg-white text-gray-600 rounded-full shadow-lg hover:bg-gray-50 transition-all">
                      <Share2 size={18} />
                    </button>
                  </div>
                </div>

                {/* Thumbnails */}
                {allImages.length > 1 && (
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {allImages.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setMainImage(img)}
                        className={`w-20 h-20 object-cover rounded-xl border-2 flex-shrink-0 transition-all ${
                          mainImage === img
                            ? "border-gray-900 shadow-md"
                            : "border-gray-200 hover:border-gray-400"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`View ${idx + 1}`}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Product Info */}
            <div className="p-8 lg:p-12">
              <div className="max-w-lg">
                
                {/* Header */}
                <div className="mb-8">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h1 className="text-3xl font-light text-gray-900 mb-2">{product.name}</h1>
                      {product.category && (
                        <p className="text-sm text-gray-500 uppercase tracking-wider">{product.category}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-baseline gap-4">
                    <span className="text-3xl font-light text-gray-900">
                        RM {parseFloat(product.price).toFixed(2)}
                    </span>
                    {product.stock !== undefined && (
                      <span className={`text-sm font-medium ${
                        product.stock > 10 ? 'text-emerald-600' : 
                        product.stock > 0 ? 'text-amber-600' : 'text-red-600'
                      }`}>
                        {product.stock > 0 ? `${product.stock} pre-orders left` : 'Out of Order'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Countdown Timer */}
                {product.preOrderClose && (
                  <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xl text-red-600 mb-1 font-bold">Pre-order</p>
                        <p className={`text-lg font-bold ${
                          isPreOrderClosed ? "text-red-600" : "text-blue-600"
                        }`}>
                          {isPreOrderClosed ? "Closed" : `Closes in ${countdown}`}
                        </p>
                        {formattedCloseDate && !isPreOrderClosed && (
                          <p className="text-xs text-blue-700 mt-1">
                            Ends {formattedCloseDate}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Description */}
                {product.description && (
                  <div className="mb-8">
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Description</h3>
                    <p className="text-gray-700 leading-relaxed">{product.description}</p>
                  </div>
                )}

                {/* Product Details */}
                <div className="mb-8">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Details</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {product.fit && (
                      <div>
                        <span className="text-gray-500">Fit</span>
                        <p className="font-medium text-gray-900">{product.fit}</p>
                      </div>
                    )}
                    {product.material && (
                      <div>
                        <span className="text-gray-500">Material</span>
                        <p className="font-medium text-gray-900">{product.material}</p>
                      </div>
                    )}
                    {product.weight && (
                      <div>
                        <span className="text-gray-500">Weight</span>
                        <p className="font-medium text-gray-900">{product.weight}g</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Size Selection */}
                {product.sizes && product.sizes.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Size</h3>
                    <div className="grid grid-cols-4 gap-2">
                      {product.sizes.map((size: string) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`h-12 border rounded-xl text-sm font-medium transition-all ${
                            selectedSize === size
                              ? "border-gray-900 bg-gray-900 text-white"
                              : "border-gray-200 text-gray-700 hover:border-gray-400 hover:bg-gray-50"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add to Cart */}
                <div className="space-y-4">
                  <button
                    onClick={handleAddToCart}
                    disabled={
                      isPreOrderClosed ||
                      isOutOfStock ||
                      (product.sizes && product.sizes.length > 0 && !selectedSize)
                    }
                    className="w-full h-14 bg-gray-900 text-white rounded-xl font-medium 
                             hover:bg-gray-800 transition-all flex items-center justify-center gap-3
                             disabled:bg-gray-300 disabled:cursor-not-allowed disabled:text-gray-500"
                  >
                    {!isOutOfStock && !isPreOrderClosed && (
                      <ShoppingCart size={20} />
                    )}
                    {isOutOfStock ? "Out of Stock" :
                     isPreOrderClosed ? "Pre-order Closed" :
                     product.sizes && product.sizes.length > 0 && !selectedSize ? "Select Size" :
                     "Add to Cart"}
                  </button>

                  {/* Service Features */}
                  <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-200">
                    <div className="text-center">
                      <div className="w-8 h-8 mx-auto mb-2 text-gray-600">
                        <Truck size={24} />
                      </div>
                      <p className="text-xs text-gray-600">Free Shipping</p>
                    </div>
                    <div className="text-center">
                      <div className="w-8 h-8 mx-auto mb-2 text-gray-600">
                        <RotateCcw size={24} />
                      </div>
                      <p className="text-xs text-gray-600">Easy Returns</p>
                    </div>
                    <div className="text-center">
                      <div className="w-8 h-8 mx-auto mb-2 text-gray-600">
                        <Shield size={24} />
                      </div>
                      <p className="text-xs text-gray-600">Secure Payment</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}