// src/app/admin/page.tsx
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function AdminPage() {
  const session = await getSession();

  // If no session, force login
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Welcome, {session.username}!</h1>
      <p>Role: {session.role}</p>
    </div>
  );
}
