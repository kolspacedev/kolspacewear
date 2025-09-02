"use client";

import { useEffect, useState } from "react";
import ProductDisplay from "@/components/ProductDisplay";

interface Product {
  id?: string | number;
  name?: string;
  title?: string;
  description?: string;
  category?: string;
  type?: string;
  sizes?: string[] | string;
  availableSizes?: string[] | string;
  price?: number;
  image?: string;
  images?: string[];
  [key: string]: any; // Allow additional properties
}

export default function ProductsPage() {
const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [size, setSize] = useState("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const res = await fetch("/api/products");
        
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const data = await res.json();
        console.log("Fetched products:", data); // Debug log
        setProducts(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        console.error("❌ Failed to fetch products", err);
        setError("Failed to load products. Please try again.");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  // Improved filtering with better error handling
  const filtered = products.filter((product) => {
    if (!product) return false;

    // Search filter - check multiple fields
    const searchTerm = search.toLowerCase().trim();
    const matchSearch = searchTerm === "" || 
      product.name?.toLowerCase().includes(searchTerm) ||
      product.title?.toLowerCase().includes(searchTerm) ||
      product.description?.toLowerCase().includes(searchTerm);

    // Category filter - handle different possible field names
    const productCategory = product.category?.toLowerCase() || product.type?.toLowerCase() || "";
    const matchCategory = category === "all" || productCategory === category.toLowerCase();

    // Size filter - handle different data structures
    let matchSize = size === "all";
    if (!matchSize && product.sizes) {
      if (Array.isArray(product.sizes)) {
        matchSize = product.sizes.some(s => s?.toString().toUpperCase() === size.toUpperCase());
      } else if (typeof product.sizes === 'string') {
        matchSize = product.sizes.toUpperCase().includes(size.toUpperCase());
      }
    }
    // Also check if sizes is stored differently
    if (!matchSize && product.availableSizes) {
      if (Array.isArray(product.availableSizes)) {
        matchSize = product.availableSizes.some(s => s?.toString().toUpperCase() === size.toUpperCase());
      }
    }

    console.log(`Product: ${product.name}, Search: ${matchSearch}, Category: ${matchCategory}, Size: ${matchSize}`); // Debug log
    
    return matchSearch && matchCategory && matchSize;
  });

  // Get unique categories from products
  const getCategories = () => {
    const cats = new Set(["all"]);
    products.forEach(product => {
      if (product.category) cats.add(product.category.toLowerCase());
      if (product.type) cats.add(product.type.toLowerCase());
    });
    return Array.from(cats);
  };

  const categories = getCategories();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-light text-gray-900">Products</h1>
          <p className="mt-2 text-gray-600">Discover our latest collection</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="sticky top-0 z-30 bg-gray-50 py-6">
          <div className="bg-white rounded-2xl shadow-sm border p-6">
            {/* Search */}
            <div className="mb-6">
              <div className="relative max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search products..."
                  className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Category</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        category === cat
                          ? "bg-gray-900 text-white shadow-lg"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md"
                      }`}
                    >
                      {cat === "all" ? "All Categories" : cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Size</label>
                <div className="flex flex-wrap gap-2">
                  {["all", "XS", "S", "M", "L", "XL", "XXL"].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        size === s
                          ? "bg-gray-900 text-white shadow-lg"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md"
                      }`}
                    >
                      {s === "all" ? "All Sizes" : s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Results count */}
            {!loading && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Showing {filtered.length} of {products.length} products
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="py-8">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-gray-500 bg-white">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Loading products...
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
                <p className="text-red-800 font-medium">{error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-gray-50 rounded-2xl p-8 max-w-md mx-auto">
                <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
                <button 
                  onClick={() => {
                    setSearch("");
                    setCategory("all");
                    setSize("all");
                  }}
                  className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Clear filters
                </button>
              </div>
            </div>
          ) : (
            <ProductDisplay products={filtered} />
          )}
        </div>
      </div>
    </div>
  );
}