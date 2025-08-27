"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminSidebar() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login"); // go back to login
    router.refresh(); // refresh server state so session is cleared
  }

  return (
    <aside className="w-64 bg-gray-800 text-white p-4">
      <h2 className="text-xl font-bold mb-6">Admin</h2>
      <nav className="flex flex-col space-y-2">
        <Link href="/admin">Dashboard</Link>
        <Link href="/admin/products">Products</Link>
        <Link href="/admin/orders">Orders</Link>
        <Link href="/admin/admins">Admins</Link>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 text-white rounded mt-4"
        >
          Logout
        </button>
      </nav>
    </aside>
  );
}
