"use client";

import { useCart } from "@/db/CartContext";
import Link from "next/link";
import Image from "next/image";

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity } = useCart(); // ✅ now using updateQuantity

  // ✅ Calculate total
  const total = cartItems.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );

  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <p className="text-gray-500 text-lg">Your cart is empty.</p>
        <Link
          href="/products"
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-8">Your Cart</h1>

      {/* ✅ Cart items list */}
      <div className="space-y-6">
        {cartItems.map((item) => (
          <div
            key={`${item.id}-${item.size || ""}`}
            className="flex items-center justify-between bg-white border rounded-xl shadow-sm p-4"
          >
            {/* Product Info */}
            <div className="flex items-center gap-4">
              <Image
                src={item.image || "/placeholder.png"}
                alt={item.name}
                width={80}
                height={80}
                className="w-20 h-20 object-cover rounded-lg"
              />
              <div>
                <h3 className="font-medium text-gray-900">{item.name}</h3>
                {item.size && (
                  <p className="text-sm text-gray-500">Size: {item.size}</p>
                )}
                <p className="text-blue-600 font-semibold">
                  RM {Number(item.price).toFixed(2)}
                </p>

                {/* ✅ Quantity Stepper */}
                <div className="flex items-center gap-3 mt-2">
                  <button
                    onClick={() =>
                      updateQuantity(item.id, item.size, (item.quantity || 1) - 1)
                    }
                    disabled={item.quantity === 1}
                    className="px-2 py-1 bg-gray-200 rounded-md disabled:opacity-50"
                  >
                    -
                  </button>
                  <span className="min-w-[30px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(item.id, item.size, (item.quantity || 1) + 1)
                    }
                    className="px-2 py-1 bg-gray-200 rounded-md"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Remove button */}
            <button
              onClick={() => removeFromCart(item.id, item.size)}
              className="text-red-500 hover:text-red-600 text-sm font-medium"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* ✅ Cart Summary */}
      <div className="mt-10 border-t pt-6 flex flex-col items-end">
        <p className="text-lg font-semibold">
          Total: <span className="text-blue-600">RM {total.toFixed(2)}</span>
        </p>
        <Link
          href="/checkout"
          className="mt-4 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}
