"use client";

import Image from "next/image";
import Link from "next/link";
import ProductDisplay from "@/components/ProductDisplay";
import { ArrowRight, Star, Shield, Truck, HeadphonesIcon } from "lucide-react";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [featured, setFeatured] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  const features = [
    {
      icon: Shield,
      title: "Premium Quality",
      description: "Carefully crafted products with attention to detail",
    },
    {
      icon: Truck,
      title: "Fast Delivery",
      description: "Quick and reliable shipping to your doorstep",
    },
    {
      icon: HeadphonesIcon,
      title: "24/7 Support",
      description: "Always here to help with your questions",
    },
  ];

  return (
    <div className="bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-900">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="relative w-full h-full">
            <Image
              src="/hero.jpg"
              alt="OPT Classic Collection"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-800/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-slate-900/30" />
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center max-w-6xl mx-auto px-6">
          <div className="mb-8">
            <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tight text-white mb-6 drop-shadow-2xl">
              CLASSIC<span className="text-blue-400">.</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-200 max-w-3xl mx-auto leading-relaxed font-light">
              Discover timeless elegance with our curated collection of premium products designed for the modern lifestyle
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/products"
              className="group inline-flex items-center space-x-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 shadow-2xl hover:shadow-blue-500/25 hover:-translate-y-1"
            >
              <span>Shop Collection</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-8 py-4 rounded-2xl font-semibold text-lg border border-white/20 transition-all duration-300"
            >
              <span>Learn More</span>
            </Link>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white animate-bounce">
          <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white rounded-full mt-2 animate-pulse" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Featured Collection
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Handpicked favorites that define style and quality
            </p>
          </div>
          {loading ? (
            <p className="text-center text-gray-500">Loading...</p>
          ) : !featured.length ? (
            <p className="text-center text-gray-500">No featured products available.</p>
          ) : (
            <ProductDisplay products={featured} />
          )}
        </div>
      </section>

      {/* All Products CTA */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="relative w-full h-full">
            <Image
              src="/all-products-banner.jpg"
              alt="All Products"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-slate-900/90" />
          </div>
        </div>
        
        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Explore Everything
          </h2>
          <p className="text-xl text-slate-300 mb-12 max-w-2xl mx-auto leading-relaxed">
            Discover our complete range of premium products, each one carefully selected to exceed your expectations
          </p>
          <Link
            href="/products"
            className="group inline-flex items-center space-x-3 bg-white hover:bg-slate-100 text-slate-900 px-10 py-5 rounded-2xl font-bold text-lg transition-all duration-300 shadow-2xl hover:shadow-white/10 hover:-translate-y-1"
          >
            <span>Shop All Products</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

 {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">What Our Customers Say</h2>
            <p className="text-xl text-slate-600">Real feedback from real customers</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah Johnson",
                text: "Absolutely love the quality and attention to detail. Every purchase has exceeded my expectations.",
                rating: 5
              },
              {
                name: "Michael Chen",
                text: "Fast shipping and excellent customer service. The products are exactly as described.",
                rating: 5
              },
              {
                name: "Emma Davis",
                text: "Premium quality at reasonable prices. Will definitely be shopping here again!",
                rating: 5
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-slate-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-amber-400 fill-current" />
                  ))}
                </div>
                <p className="text-slate-700 mb-6 leading-relaxed">"{testimonial.text}"</p>
                <p className="font-semibold text-slate-900">{testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            {/* Brand */}
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-2xl font-bold mb-4">One Plus Two</h3>
              <p className="text-slate-400 max-w-md leading-relaxed mb-6">
                Curating exceptional products for discerning customers who value quality, style, and craftsmanship.
              </p>
              <div className="flex space-x-4">
                <Link href="#" className="w-10 h-10 bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center justify-center transition-colors">
                  <span className="text-sm font-medium">IG</span>
                </Link>
                <Link href="#" className="w-10 h-10 bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center justify-center transition-colors">
                  <span className="text-sm font-medium">TT</span>
                </Link>
                <Link href="#" className="w-10 h-10 bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center justify-center transition-colors">
                  <span className="text-sm font-medium">YT</span>
                </Link>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-6">Quick Links</h4>
              <div className="space-y-3">
                <Link href="#" className="block text-slate-400 hover:text-white transition-colors">FAQ</Link>
                <Link href="#" className="block text-slate-400 hover:text-white transition-colors">Shipping Info</Link>
                <Link href="#" className="block text-slate-400 hover:text-white transition-colors">Returns</Link>
                <Link href="#" className="block text-slate-400 hover:text-white transition-colors">Size Guide</Link>
              </div>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold mb-6">Legal</h4>
              <div className="space-y-3">
                <Link href="#" className="block text-slate-400 hover:text-white transition-colors">Terms</Link>
                <Link href="#" className="block text-slate-400 hover:text-white transition-colors">Privacy</Link>
                <Link href="#" className="block text-slate-400 hover:text-white transition-colors">Cookies</Link>
                <Link href="#" className="block text-slate-400 hover:text-white transition-colors">Refund Policy</Link>
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="border-t border-slate-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-slate-400 text-sm mb-4 md:mb-0">
                © {new Date().getFullYear()} One Plus Two. All rights reserved.
              </p>
              <div className="flex items-center space-x-4">
                <span className="text-slate-400 text-sm">We accept:</span>
                <div className="flex space-x-3">
                  <div className="w-10 h-6 bg-slate-800 rounded flex items-center justify-center">
                    <span className="text-xs font-medium">VISA</span>
                  </div>
                  <div className="w-10 h-6 bg-slate-800 rounded flex items-center justify-center">
                    <span className="text-xs font-medium">MC</span>
                  </div>
                  <div className="w-10 h-6 bg-slate-800 rounded flex items-center justify-center">
                    <span className="text-xs font-medium">BP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
