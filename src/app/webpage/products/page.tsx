"use client";

import { useEffect, useState } from "react";
import ProductGrid from "@/components/ProductGrid";

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [size, setSize] = useState("all");

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error("Failed to fetch products", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  // 🔎 Filter logic
  const filtered = products.filter((p) => {
    const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === "all" || p.category === category;
    const matchSize = size === "all" || p.sizes?.includes(size);
    return matchSearch && matchCategory && matchSize;
  });

  return (
    <div className="min-h-screen bg-black flex justify-center">
      {/* Inner white container covering ~80% */}
      <div className="w-[80%] min-h-screen bg-white text-black shadow-lg">
        {/* Sticky Filter Box */}
        <div className="sticky top-16 z-20 px-6 mb-8">
          <div className="bg-gradient-to-br from-[#f5f5f0] to-[#eae7dc] rounded-xl shadow-lg border border-[#d6ccc2] p-4">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              {/* 🔍 Search */}
              <input
                type="text"
                placeholder="Search products..."
                className="bg-white border border-gray-300 text-black px-3 py-2 rounded-lg w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-black"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {/* 🏷️ Categories */}
              <div className="flex gap-2 flex-wrap">
                {["all", "tshirt", "hoodie", "pants"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                      category === cat
                        ? "bg-black text-white shadow"
                        : "bg-[#ede9dd] text-gray-700 hover:bg-[#d6ccc2]"
                    }`}
                  >
                    {cat === "all"
                      ? "All"
                      : cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>

              {/* 📏 Sizes */}
              <div className="flex gap-2 flex-wrap">
                {["all", "S", "M", "L", "XL"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                      size === s
                        ? "bg-black text-white shadow"
                        : "bg-[#ede9dd] text-gray-700 hover:bg-[#d6ccc2]"
                    }`}
                  >
                    {s === "all" ? "All Sizes" : s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="px-6 pb-12 mt-28 ">
          {loading ? (
            <p className="text-center text-gray-500">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-center text-gray-500">No products found.</p>
          ) : (
            <ProductGrid products={filtered} />
          )}
        </div>
      </div>
    </div>
  );
}
