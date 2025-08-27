// src/app/admin/layout.tsx (Server Component)
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    // 🚫 Not logged in → send back to login
    redirect("/login");
  }

  return (
    <div className="flex h-screen">
      <AdminSidebar />
      <main className="flex-1 p-6 bg-gray-50">{children}</main>
    </div>
  );
}
