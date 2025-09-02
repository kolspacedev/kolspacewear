"use client";

import {
  Search,
  Package,
  Truck,
  CheckCircle,
  Clock,
  X,
  HelpCircle,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import toast from "react-hot-toast";
import ProductDisplay from "@/components/ProductDisplay";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalAmount: string;
  status: string;
  trackingNumber: string | null;
  paymentStatus: string;
  createdAt: string;
  items: Array<{
    id: number;
    productName: string;
    quantity: number;
    price: string;
  }>;
}

// 🔹 Status config with icons + color badges
const statusConfig = {
  pending: {
    icon: Clock,
    label: "Processing",
    className: "bg-amber-100 text-amber-700 border border-amber-200",
  },
  processing: {
    icon: Truck,
    label: "Ongoing",
    className: "bg-indigo-100 text-indigo-700 border border-indigo-200",
  },
  shipping: {
    icon: Truck,
    label: "On Transit",
    className: "bg-cyan-100 text-cyan-700 border border-cyan-200",
  },
  delivered: {
    icon: CheckCircle,
    label: "Delivered",
    className: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  },
  refunded: {
    icon: X,
    label: "Refunded",
    className: "bg-red-100 text-red-700 border border-red-200",
  },
} as const;

export default function CheckOrderPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [featured, setFeatured] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await fetch("/api/products");
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();

        // ✅ Only keep products with isFeatured = 1
        const filtered = data.filter((p: any) => p.isFeatured === 1 || p.isFeatured === true);

        // Optional: limit to 4
        setFeatured(filtered.slice(0, 4));
      } catch (err) {
        console.error("❌ Error fetching featured products:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsLoading(true);
    setSearchAttempted(true);

    try {
      const response = await fetch(
        `/api/orders/search?q=${encodeURIComponent(searchTerm)}`
      );
      const data = await response.json();

      if (response.ok) {
        setOrders(data.orders || []); // 👈 expect array from API
      } else {
        setOrders([]);
        toast.error(data.message || "Order not found");
      }
    } catch (error) {
      toast.error("An error occurred while searching for the order");
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  // 🔹 Badge Renderer
  const StatusBadge = ({ status }: { status: string }) => {
    const config =
      statusConfig[status as keyof typeof statusConfig] || {
        icon: HelpCircle,
        label: "Unknown",
        className: "bg-gray-100 text-gray-700 border border-gray-200",
      };
    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${config.className}`}
      >
        <Icon className="w-4 h-4" />
        {config.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <Navbar />

      <div className="w-[80%] min-h-screen mx-auto px-4 py-12 mt-16">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-6 shadow-lg">
            <Search className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
            Track Your Order
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Enter your order details to get real-time updates on your delivery
          </p>
        </div>

        {/* Search Form */}
        <div className="max-w-2xl mx-auto mb-16">
          <form onSubmit={handleSearch} className="relative">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Order number, email, or phone number"
                className="w-full px-6 py-4 text-lg bg-white border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all duration-200 outline-none shadow-sm"
                required
              />
              <button
                type="submit"
                disabled={isLoading}
                className="absolute right-2 top-2 bottom-2 px-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold transition-all duration-200 hover:from-blue-700 hover:to-purple-700 focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
                <span className="hidden sm:inline">
                  {isLoading ? "Searching..." : "Search"}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Orders Results */}
        {orders.length > 0 && (
          <div className="max-w-4xl mx-auto mb-20 space-y-10">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white shadow-lg rounded-2xl p-8 border border-slate-100"
              >
                <h2 className="text-2xl font-bold mb-4">
                  Order #{order.orderNumber}
                </h2>
                <p className="text-slate-600 mb-6">
                  Placed on {new Date(order.createdAt).toLocaleDateString()}
                </p>

                <div className="flex items-center space-x-4 mb-6">
                  <StatusBadge status={order.status} />
                </div>

                <div className="divide-y divide-slate-200">
                  {order.items.map((item) => (
                    <div key={item.id} className="py-4 flex justify-between">
                      <span>
                        {item.productName} × {item.quantity}
                      </span>
                      <span>RM {Number(item.price).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>RM {Number(order.totalAmount).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Results */}
        {searchAttempted && orders.length === 0 && !isLoading && (
          <div className="text-center py-16 mb-20">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-100 rounded-full mb-6">
              <Package className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-2xl font-semibold text-slate-700 mb-3">
              Order Not Found
            </h2>
            <p className="text-slate-500 max-w-md mx-auto">
              We couldn't find an order matching your search. Please double-check
              your details and try again.
            </p>
          </div>
        )}

        {/* ✅ Product Grid Section */}
        <section className="mt-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Our Products
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Discover our most popular products, carefully selected just for you
            </p>
          </div>

          <div className="px-0 pb-12 mt-10">
            {loading ? (
              <p className="text-center text-gray-500">Loading...</p>
            ) : (
              <ProductDisplay products={featured} />
            )}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={() => router.push("/products")}
              className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <span>View All Products</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
