"use client";

import Link from "next/link";
import { ShoppingCart, X } from "lucide-react";
import { useCart } from "@/db/CartContext";
import { useEffect, useState } from "react";

/* Utility: check if product is new */
function isNew(createdAt: string) {
  const now = new Date();
  const productDate = new Date(createdAt);
  const diffDays =
    (now.getTime() - productDate.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= 3;
}

/* Hook: countdown for preorder */
function useCountdown(closeDate?: string) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    if (!closeDate) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(closeDate).getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft("Pre-order closed");
        clearInterval(interval);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft(`Closes in ${days}d ${hours}h ${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(interval);
  }, [closeDate]);

  return timeLeft;
}

/* 🔹 Subcomponent for each product */
function ProductCard({
  product,
  onRemove,
}: {
  product: any;
  onRemove?: (id: number) => void;
}) {
  const { addToCart } = useCart();
  const countdown = useCountdown(product.preOrderClose);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const handleAddToCart = () => {
    if (!selectedSize && product.sizes?.length > 0) return;
    addToCart({ ...product, size: selectedSize });
  };

  return (
    <div
      key={product.id}
      className="group bg-white dark:bg-gray-900 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
    >
      {/* Product Image */}
      <div className="relative">
        <Link href={`/products/${product.id}`} className="block relative">
          <img
            src={product.image || "/placeholder.png"}
            alt={product.name}
            className="w-full h-60 object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* New badge */}
          {isNew(product.createdAt) && (
            <span className="absolute top-3 left-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full shadow">
              New
            </span>
          )}

          {/* Close order countdown */}
          {product.preOrderClose && (
            <span
              className={`absolute top-3 right-3 text-[11px] font-medium px-2 py-1 rounded-full shadow 
                ${
                  countdown === "Pre-order closed"
                    ? "bg-red-500 text-white"
                    : "bg-blue-600 text-white"
                }`}
            >
              {countdown}
            </span>
          )}
        </Link>

        {/* Remove button */}
        {onRemove && (
          <button
            onClick={() => onRemove(product.id)}
            className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full shadow p-1 hover:text-red-500 transition"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4 text-center space-y-2">
        <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">
          {product.name}
        </h3>
        <p className="text-blue-600 font-semibold">
          RM {Number(product.price || 0).toFixed(2)}
        </p>

        {/* Add to Cart / Select Size */}
        <div className="relative mt-4">
          <button
            onClick={handleAddToCart}
            className="w-full py-2 px-4 bg-blue-600 text-white rounded-xl font-medium 
                       hover:bg-blue-700 transition flex items-center justify-center gap-2 relative"
            disabled={
              countdown === "Pre-order closed" ||
              (product.sizes?.length > 0 && !selectedSize)
            }
          >
            <ShoppingCart size={18} />
            {product.sizes?.length > 0 && !selectedSize
              ? "Select Size"
              : "Add to Cart"}
          </button>

          {/* Size selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div
              className="absolute -top-14 left-1/2 transform -translate-x-1/2 
                         bg-white dark:bg-gray-800 shadow-lg rounded-lg px-2 py-1 
                         hidden group-hover:flex gap-2 z-10"
            >
              {product.sizes.map((size: string) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-8 h-8 flex items-center justify-center text-sm rounded-md border transition 
                    ${
                      selectedSize === size
                        ? "bg-blue-600 text-white border-blue-600"
                        : "text-gray-700 dark:text-gray-200 hover:bg-blue-100"
                    }`}
                >
                  {size}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* 🔹 Parent Grid */
export default function ProductGrid({
  products = [],
  onRemove,
}: {
  products?: any[];
  onRemove?: (id: number) => void;
}) {
  if (!products.length) {
    return (
      <div className="text-center text-gray-500 mt-6">
        No products available.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} onRemove={onRemove} />
      ))}
    </div>
  );
}
