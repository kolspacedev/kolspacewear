import AdminOrderList from "@/components/admin/AdminOrderList";

export default function OrdersPage() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Manage Orders</h1>
      <AdminOrderList />
    </div>
  );
}
