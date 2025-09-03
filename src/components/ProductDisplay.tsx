"use client";

import Link from "next/link";
import { ShoppingCart, X } from "lucide-react";
import { useCart } from "@/db/CartContext";
import { useState, useEffect } from "react";

/* ✅ Utility: check if product is new */
function isNew(createdAt: string) {
  const now = new Date();
  const productDate = new Date(createdAt);
  const diffDays =
    (now.getTime() - productDate.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= 3;
}

/* ✅ Hook: countdown for preorder */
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

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(interval);
  }, [closeDate]);

  return timeLeft;
}

/* 🔹 Product Card */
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
      className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition border border-gray-100 
      flex flex-col justify-between h-[420px]" // ✅ fixed height
    >
      {/* ✅ Product Image */}
      <div className="relative w-full h-56 overflow-hidden">
        <Link href={`/products/${product.id}`} className="block w-full h-full">
          <img
            src={product.image || "/placeholder.png"}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* ✅ New badge */}
          {isNew(product.createdAt) && (
            <span className="absolute top-3 left-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full shadow">
              New
            </span>
          )}

          {/* ✅ Countdown */}
          {product.preOrderClose && (
            <span
              className={`absolute top-3 right-3 text-[11px] font-medium px-2 py-1 rounded-full shadow 
                ${
                  countdown === "Pre-order closed"
                    ? "bg-red-500 text-white"
                    : "bg-blue-600 text-white"
                }`}
            >
              <p className="font-bold text-xs w-32 text-center">Pre-Order Closes in  </p><p className="font-bold text-sm w-32 text-center">{countdown}</p> 
            </span>
          )}
        </Link>

        {/* ✅ Remove button (admin only) */}
        {onRemove && (
          <button
            onClick={() => onRemove(product.id)}
            className="absolute top-3 right-3 bg-white/90 rounded-full shadow p-1 hover:text-red-500 transition"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* ✅ Info Section */}
      <div className="flex flex-col flex-grow justify-between p-4 text-center space-y-3">
        <div>
          <h3 className="font-medium text-gray-900 truncate">{product.name}</h3>
          <p className="text-blue-600 font-semibold">
            RM {Number(product.price || 0).toFixed(2)}
          </p>
        </div>

        {/* ✅ Size Selection */}
        {product.sizes &&
          product.sizes.length > 0 &&
          countdown !== "Pre-order closed" && (
            <div className="flex flex-wrap justify-center gap-2 mt-2">
              {product.sizes.map((size: string) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-3 py-1 text-sm rounded-md border transition 
                    ${
                      selectedSize === size
                        ? "bg-blue-600 text-white border-blue-600"
                        : "text-gray-700 hover:bg-blue-100"
                    }`}
                >
                  {size}
                </button>
              ))}
            </div>
          )}

        {/* ✅ Action Button */}
        <div className="mt-auto">
          {countdown === "Pre-order closed" ? (
            <button
              disabled
              className="w-full py-2 px-4 rounded-xl bg-gray-400 text-gray-200 cursor-not-allowed"
            >
              Closed
            </button>
          ) : product.sizes?.length > 0 && !selectedSize ? (
            <p className="text-sm text-gray-500">Please select a size above</p>
          ) : (
            <button
              onClick={handleAddToCart}
              className="w-full py-2 px-4 rounded-xl flex items-center justify-center gap-2 bg-blue-600 text-white hover:bg-blue-700 transition"
            >
              <ShoppingCart size={18} />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* 🔹 Grid Display */
export default function ProductDisplay({
  products,
  onRemove,
}: {
  products: any[];
  onRemove?: (id: number) => void;
}) {
  if (!products || !products.length) {
    return (
      <div className="text-center text-gray-500 mt-6">
        No products available.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-8">
      {products.map((p) => (
        <div key={p.id} className="w-80"> {/* ✅ fixed card width */}
          <ProductCard product={p} onRemove={onRemove} />
        </div>
      ))}
    </div>
  );
}
