"use client";

import Link from "next/link";
import Image from "next/image";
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
        {/* ✅ Logo Image */}
        <Link href="/" className="flex items-center">
          <Image
            src="/logo_ksw_black.png"
            alt="KolspaceWear Logo"
            width={140}
            height={40}
            priority
            className="h-10 w-auto object-contain"
          />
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

        {/* Cart button */}
        <div className="relative">
          {/* Desktop (hover) */}
          <div
            className="hidden md:block"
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

            {/* Cart Popup (desktop hover) */}
            <AnimatePresence>
              {showCartPopup && cartItemsCount > 0 && (
                <motion.div
                  className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-lg border p-4 z-50 cursor-pointer"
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

          {/* Mobile (click opens bottom sheet) */}
          <div className="md:hidden">
            <button
              className="relative p-2 text-gray-700 hover:text-blue-600"
              onClick={() => setShowCartPopup(true)}
            >
              <ShoppingCart size={24} />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {/* Bottom Sheet Popup (mobile) */}
            <AnimatePresence>
              {showCartPopup && cartItemsCount > 0 && (
                <>
                  {/* Backdrop */}
                  <motion.div
                    className="fixed inset-0 bg-black/50 z-40"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowCartPopup(false)}
                  />
                  {/* Bottom sheet */}
                  <motion.div
                    className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-lg p-6 z-50"
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-semibold text-gray-800">
                        Cart Items
                      </h3>
                      <button
                        onClick={() => setShowCartPopup(false)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <ul className="space-y-2 max-h-60 overflow-y-auto">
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

                    <p className="mt-4 text-sm font-medium text-gray-900 text-right">
                      Total:{" "}
                      <span className="text-blue-600">
                        RM {total.toFixed(2)}
                      </span>
                    </p>

                    <button
                      onClick={() => {
                        setShowCartPopup(false);
                        router.push("/cart");
                      }}
                      className="mt-4 w-full py-2 px-4 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition"
                    >
                      Go to Cart →
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-gray-700 ml-4"
          onClick={() => setIsMenuOpen(true)}
        >
          <Menu size={28} />
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
            />

            <motion.div
              className="fixed top-0 right-0 w-64 h-full bg-white shadow-lg z-50 flex flex-col"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Menu</h2>
                <button onClick={() => setIsMenuOpen(false)}>
                  <X size={24} />
                </button>
              </div>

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
