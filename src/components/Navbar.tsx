"use client";

import Link from "next/link";
import { ShoppingCart, Package, Menu, X } from "lucide-react";
import { useCart } from "@/db/CartContext";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { cartItems } = useCart();
  const cartItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showCartPopup, setShowCartPopup] = useState(false);
  const router = useRouter();

  // Detect scroll for transparent → white navbar
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-colors duration-300 ${
        scrolled ? "bg-white shadow-md" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16">
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-bold"
          style={{ color: scrolled ? "#2563eb" : "#fff" }}
        >
          KolspaceWear
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-8 text-gray-700">
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/check-order" className="flex items-center space-x-1">
            <Package size={18} />
            <span>Track Order</span>
          </Link>
        </div>

        {/* Cart with hover popup */}
        <div
          className="relative"
          onMouseEnter={() => setShowCartPopup(true)}
          onMouseLeave={() => setShowCartPopup(false)}
        >
          <button className="relative p-2 text-gray-700 hover:text-blue-600">
            <ShoppingCart size={24} />
            {cartItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {cartItemsCount}
              </span>
            )}
          </button>

          {/* Cart Popup */}
          <AnimatePresence>
            {showCartPopup && cartItemsCount > 0 && (
              <motion.div
                className="absolute right-0 mt-2 w-72 bg-white shadow-lg rounded-lg border p-4 z-50 cursor-pointer"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onClick={() => router.push("/cart")}
              >
                <h3 className="font-semibold mb-2 text-gray-800">
                  Cart Items
                </h3>
                <ul className="space-y-2 max-h-40 overflow-y-auto">
                  {cartItems.map((item) => (
                    <li
                      key={`${item.id}-${item.size || "default"}`}
                      className="flex justify-between text-sm text-gray-700"
                    >
                      <span className="truncate">{item.name}</span>
                      <span>x{item.quantity}</span>
                    </li>
                  ))}
                </ul>

                {/* Total Price */}
                <p className="mt-3 text-sm font-medium text-gray-900 text-right">
                  Total:{" "}
                  <span className="text-blue-600">
                    RM {total.toFixed(2)}
                  </span>
                </p>

                <p className="mt-1 text-sm text-blue-600 text-right">
                  View Cart →
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-gray-700 ml-4"
          onClick={() => setIsMenuOpen(true)}
        >
          <Menu size={28} />
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/50 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
            />

            {/* Drawer */}
            <motion.div
              className="fixed top-0 right-0 w-64 h-full bg-white shadow-lg z-50 flex flex-col"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Menu</h2>
                <button onClick={() => setIsMenuOpen(false)}>
                  <X size={24} />
                </button>
              </div>

              {/* Links with staggered animation */}
              <motion.div
                className="flex flex-col p-4 space-y-4"
                initial="hidden"
                animate="show"
                exit="hidden"
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: { staggerChildren: 0.15 },
                  },
                }}
              >
                {[
                  { href: "/", label: "Home" },
                  { href: "/products", label: "Products" },
                  {
                    href: "/check-order",
                    label: "Track Order",
                    icon: <Package size={18} />,
                  },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    variants={{
                      hidden: { opacity: 0, y: -20 },
                      show: { opacity: 1, y: 0 },
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center space-x-1"
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
}
