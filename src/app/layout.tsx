// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "@/db/CartContext";
import LayoutContent from "@/components/LayoutContent";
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
  // Use a different approach - check if we're in admin based on the request
  const hdrs = await headers();
  const referer = hdrs.get("referer") || "";
  const host = hdrs.get("host") || "";
  const userAgent = hdrs.get("user-agent") || "";
  
  // Alternative: Create a client component wrapper
  return (
    <html lang="en">
      <body className={inter.className}>
        <CartProvider>
          <LayoutContent>{children}</LayoutContent>
          <Toaster position="top-right" />
        </CartProvider>
      </body>
    </html>
  );
}