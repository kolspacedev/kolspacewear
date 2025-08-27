"use client";

import { useState, useEffect } from "react";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/db/CartContext";

function isNew(createdAt: string) {
  const now = new Date();
  const productDate = new Date(createdAt);
  const diffDays = (now.getTime() - productDate.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= 3;
}

function useCountdown(closeDate?: string) {
  const [timeLeft, setTimeLeft] = useState("");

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

      setTimeLeft(`Closes in ${days}d ${hours}h ${minutes}m ${seconds}s`);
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

  // ✅ use gallery column or fallback to []
  const gallery: string[] = Array.isArray(product.gallery)
    ? product.gallery
    : typeof product.gallery === "string"
    ? JSON.parse(product.gallery)
    : [];

  const allImages = [product.image, ...gallery];
  const [mainImage, setMainImage] = useState(allImages[0] || "/placeholder.png");

  const countdown = product.preOrderClose ? useCountdown(product.preOrderClose) : "";
  const formattedCloseDate = product.preOrderClose
    ? new Date(product.preOrderClose).toLocaleString()
    : null;

  const handleAddToCart = () => {
    if (product.sizes?.length > 0 && !selectedSize) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      size: selectedSize || undefined,
      image: product.image,
      quantity: 1,
    });
  };

  return (
    <div className="max-w-5xl mx-auto p-6 grid md:grid-cols-2 gap-8 mt-20 border-t-2 pt-20">
      {/* Left: Image Gallery */}
      <div>
        <div className="relative">
          <img
            src={mainImage}
            alt={product.name}
            className="w-full h-[500px] object-cover rounded-2xl shadow-md"
          />
          {isNew(product.createdAt) && (
            <span className="absolute top-4 left-4 bg-green-500 text-white text-xs px-3 py-1 rounded-full shadow">
              New
            </span>
          )}
        </div>

        {/* ✅ Thumbnails (horizontal strip) */}
        <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
          {allImages.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`Thumbnail ${idx}`}
              onClick={() => setMainImage(img)}
              className={`w-20 h-20 object-cover rounded-lg cursor-pointer border flex-shrink-0
                ${
                  mainImage === img
                    ? "border-blue-600"
                    : "border-gray-200 hover:border-blue-400"
                }`}
            />
          ))}
        </div>
      </div>

      {/* Right: Product Info */}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-blue-600 font-semibold text-lg">
            RM {Number(product.price).toFixed(2)}
          </p>
        </div>

        {/* Countdown */}
        {product.preOrderClose && (
          <div className="space-y-1">
            <p
              className={`text-sm font-medium ${
                countdown === "Pre-order closed"
                  ? "text-red-500"
                  : "text-blue-600 dark:text-blue-400"
              }`}
            >
              {countdown}
            </p>
            {formattedCloseDate && (
              <p className="text-xs text-gray-500">
                Closes on: {formattedCloseDate}
              </p>
            )}
          </div>
        )}

        {/* Details */}
        <div className="space-y-2 text-sm text-gray-700">
          <p><strong>Description:</strong> {product.description}</p>
          <p><strong>Category:</strong> {product.category}</p>
          <p><strong>Fit:</strong> {product.fit}</p>
          <p><strong>Material:</strong> {product.material}</p>
          <p><strong>Weight:</strong> {product.weight}g</p>
          <p><strong>Stock Available:</strong> {product.stock}</p>
        </div>

        {/* Size Selection */}
        {product.sizes?.length > 0 && (
          <div>
            <h3 className="font-medium mb-2">Select Size</h3>
            <div className="flex gap-2 flex-wrap">
              {product.sizes.map((size: string) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-4 py-2 border rounded-lg text-sm transition ${
                    selectedSize === size
                      ? "bg-blue-600 text-white border-blue-600"
                      : "text-gray-700 hover:bg-blue-100"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          disabled={
            countdown === "Pre-order closed" ||
            (product.sizes?.length > 0 && !selectedSize)
          }
          className="w-full py-3 px-4 bg-blue-600 text-white rounded-xl font-medium 
                     hover:bg-blue-700 transition flex items-center justify-center gap-2"
        >
          <ShoppingCart size={18} />
          {product.sizes?.length > 0 && !selectedSize
            ? "Select Size"
            : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
