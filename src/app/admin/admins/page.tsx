"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";

interface Admin {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
}

export default function AdminsPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    fullName: "",
    role: "admin",
  });

  useEffect(() => {
    loadAdmins();
  }, []);

  const loadAdmins = async () => {
    try {
      const res = await fetch("/api/admin/admins");
      const data = await res.json();
      setAdmins(data);
    } catch (err) {
      toast.error("Failed to load admins");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to create admin");
      toast.success("Admin created");
      setForm({ username: "", email: "", password: "", fullName: "", role: "admin" });
      loadAdmins();
    } catch (err) {
      toast.error("Error creating admin");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Manage Admins</h1>

      {/* Add Admin Form */}
      <form onSubmit={handleSubmit} className="space-y-4 border p-4 rounded-lg mb-6">
        <input
          type="text"
          placeholder="Username"
          className="border p-2 rounded w-full"
          value={form.username}
          onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
          required
        />
        <input
          type="email"
          placeholder="Email"
          className="border p-2 rounded w-full"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="border p-2 rounded w-full"
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          required
        />
        <input
          type="text"
          placeholder="Full Name"
          className="border p-2 rounded w-full"
          value={form.fullName}
          onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
        />
        <select
          className="border p-2 rounded w-full"
          value={form.role}
          onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
        >
          <option value="admin">Admin</option>
          <option value="superadmin">Super Admin</option>
        </select>
        <button className="bg-blue-600 text-white px-4 py-2 rounded">Add Admin</button>
      </form>

      {/* List of Admins */}
      {loading ? (
        <p>Loading admins...</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Username</th>
              <th className="p-2 border">Email</th>
              <th className="p-2 border">Full Name</th>
              <th className="p-2 border">Role</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.id}>
                <td className="p-2 border">{a.username}</td>
                <td className="p-2 border">{a.email}</td>
                <td className="p-2 border">{a.fullName}</td>
                <td className="p-2 border">{a.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
