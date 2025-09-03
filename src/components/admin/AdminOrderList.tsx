"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  address?: string;
  totalAmount: string | number;
  trackingNumber?: string | null;
  items?: any[];
  status: string;
  createdAt: string;
}

const STATUS_OPTIONS = ["all", "pending", "processing", "shipping", "delivered", "refunded"];

export default function AdminOrderList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Popup
  const [showPopup, setShowPopup] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [trackingNumber, setTrackingNumber] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error("❌ Error loading orders:", err);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");

      toast.success("Order status updated");
      loadOrders();
    } catch (err) {
      console.error("❌ Error updating order:", err);
      toast.error("Failed to update order");
    }
  };

  const updateTracking = async () => {
    if (!selectedOrder) return;
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackingNumber }),
      });
      if (!res.ok) throw new Error("Failed to update tracking number");

      toast.success("Tracking number added");
      setShowPopup(false);
      setTrackingNumber("");
      loadOrders();
    } catch (err) {
      console.error("❌ Error updating tracking:", err);
      toast.error("Failed to update tracking");
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  if (loading) return <p>Loading orders...</p>;

  // Apply filters
  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    const q = searchQuery.toLowerCase();
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      order.customerEmail.toLowerCase().includes(q);

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="bg-white shadow rounded-lg p-1 xl:p-3">
      <h2 className="text-2xl font-semibold mb-4">Orders</h2>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2 w-full md:w-64">
          <input
            type="text"
            placeholder="Search order no, name, or email"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
          />
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <>
          {/* ✅ Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="p-3 border">Order No</th>
                  <th className="p-3 border">Customer</th>
                  <th className="p-3 border">Email</th>
                  <th className="p-3 border">Phone</th>
                  <th className="p-3 border">Address</th>
                  <th className="p-3 border">Total</th>
                  <th className="p-3 border">Tracking</th>
                  <th className="p-3 border">Status</th>
                  <th className="p-3 border">Created</th>
                  <th className="p-3 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b">
                    <td className="p-3 border">{order.orderNumber}</td>
                    <td className="p-3 border">{order.customerName}</td>
                    <td className="p-3 border">{order.customerEmail}</td>
                    <td className="p-3 border">{order.customerPhone || "-"}</td>
                    <td className="p-3 border whitespace-pre-wrap">
                      {order.address || "-"}
                    </td>
                    <td className="p-3 border">
                      RM{" "}
                      {order.totalAmount
                        ? parseFloat(order.totalAmount as string).toFixed(2)
                        : "0.00"}
                    </td>
                    <td className="p-3 border">
                      {order.trackingNumber ? (
                        order.trackingNumber
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowPopup(true);
                          }}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                        >
                          Add Tracking
                        </button>
                      )}
                    </td>
                    <td className="p-3 border">{order.status}</td>
                    <td className="p-3 border">
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                    <td className="p-3 border">
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        className="border rounded p-1"
                      >
                        {STATUS_OPTIONS.filter((s) => s !== "all").map(
                          (status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ✅ Mobile Card View */}
          <div className="space-y-4 md:hidden">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="border rounded-lg p-4 shadow-sm bg-gray-50"
              >
                <div className="flex justify-between items-center mb-2">
                  <p className="font-semibold">#{order.orderNumber}</p>
                  <span className="text-xs px-2 py-1 rounded bg-gray-200">
                    {order.status}
                  </span>
                </div>

                <div className="grid gap-1 text-sm text-gray-700">
                  <p>{order.customerName}</p>
                  <p>{order.customerEmail}</p>
                  <p>{order.customerPhone || "-"}</p>
                  <p className="whitespace-pre-wrap">{order.address || "-"}</p>
                </div>

                <p className="mt-2 font-medium">
                  RM{" "}
                  {order.totalAmount
                    ? parseFloat(order.totalAmount as string).toFixed(2)
                    : "0.00"}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(order.createdAt).toLocaleString()}
                </p>

                <div className="mt-3 flex flex-col gap-2">
                  {order.trackingNumber ? (
                    <span className="text-sm text-gray-700">
                      Tracking: {order.trackingNumber}
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowPopup(true);
                      }}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                    >
                      Add Tracking
                    </button>
                  )}

                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="border rounded p-2 text-sm"
                  >
                    {STATUS_OPTIONS.filter((s) => s !== "all").map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Popup Modal */}
      {showPopup && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md md:max-w-lg">
            <h3 className="text-lg font-semibold mb-4">
              Add Tracking Number for {selectedOrder.orderNumber}
            </h3>
            <input
              type="text"
              placeholder="Enter tracking number"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-4"
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowPopup(false)}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={updateTracking}
                className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
