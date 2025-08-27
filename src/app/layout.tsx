// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "@/db/CartContext";
import Navbar from "@/components/Navbar";
import { headers } from "next/headers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Kolspace Wear",
  description: "Your Outfit Of The Day",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ✅ Await headers()
  const hdrs = await headers();
  const pathname = hdrs.get("x-invoke-path") || ""; // available in Next 15+
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <html lang="en">
      <body className={inter.className}>
        <CartProvider>
          {/* 🚫 Hide Navbar if inside /admin */}
          {!isAdminRoute && <Navbar />}
          {children}
          <Toaster position="top-right" />
        </CartProvider>
      </body>
    </html>
  );
}
