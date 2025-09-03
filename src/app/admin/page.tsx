// src/app/admin/page.tsx
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { products, orders } from "@/db/schema";
import { eq, count, desc, and, not } from "drizzle-orm";
import {
  Package,
  ShoppingBag,
  Clock,
  TrendingUp,
  AlertCircle,
  Eye,
} from "lucide-react";
import Link from "next/link";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  recentOrders: any[];
}

// ─────────────────────────────────────────────
// Fetch stats
// ─────────────────────────────────────────────
async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const [totalProductsResult] = await db
      .select({ count: count() })
      .from(products);

    const [activeProductsResult] = await db
      .select({ count: count() })
      .from(products)
      .where(eq(products.isActive, true));

    const [totalOrdersResult] = await db
      .select({ count: count() })
      .from(orders);

    const [pendingOrdersResult] = await db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.status, "pending"));

    const [completedOrdersResult] = await db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.status, "delivered"));

    const revenueResult = await db
      .select({
        totalAmount: orders.totalAmount,
      })
      .from(orders)
      .where(eq(orders.status, "delivered"));

    const totalRevenue = revenueResult.reduce(
      (sum, order) => sum + parseFloat(order.totalAmount || "0"),
      0
    );

    const recentOrders = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        customerEmail: orders.customerEmail,
        totalAmount: orders.totalAmount,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(
        and(not(eq(orders.status, "delivered")), not(eq(orders.status, "cancelled")))
      )
      .orderBy(desc(orders.createdAt))
      .limit(10);

    return {
      totalProducts: totalProductsResult.count,
      activeProducts: activeProductsResult.count,
      totalOrders: totalOrdersResult.count,
      pendingOrders: pendingOrdersResult.count,
      completedOrders: completedOrdersResult.count,
      totalRevenue,
      recentOrders,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
      totalProducts: 0,
      activeProducts: 0,
      totalOrders: 0,
      pendingOrders: 0,
      completedOrders: 0,
      totalRevenue: 0,
      recentOrders: [],
    };
  }
}

// ─────────────────────────────────────────────
// UI Components
// ─────────────────────────────────────────────
function StatCard({
  title,
  value,
  icon: Icon,
  subtitle,
  color = "blue",
}: {
  title: string;
  value: string | number;
  icon: any;
  subtitle?: string;
  color?: "blue" | "green" | "orange" | "red" | "purple";
}) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600 border-blue-200",
    green: "bg-green-50 text-green-600 border-green-200",
    orange: "bg-orange-50 text-orange-600 border-orange-200",
    red: "bg-red-50 text-red-600 border-red-200",
    purple: "bg-purple-50 text-purple-600 border-purple-200",
  };

  return (
    <div className="bg-white rounded-2xl p-3 xl:p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          <Icon size={24} />
        </div>
      </div>

      <div>
        <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
        <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
    </div>
  );
}

function OrderRow({ order }: { order: any }) {
  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
    processing: "bg-blue-100 text-blue-800 border-blue-200",
    shipped: "bg-purple-100 text-purple-800 border-purple-200",
    delivered: "bg-green-100 text-green-800 border-green-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <p className="font-medium text-gray-900">#{order.orderNumber}</p>
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full border ${
              statusColors[order.status as keyof typeof statusColors] ||
              statusColors.pending
            }`}
          >
            {order.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
          <span>{order.customerName}</span>
          <span>•</span>
          <span>{order.customerEmail}</span>
          <span>•</span>
          <span>
            {new Date(order.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-4">
        <p className="font-semibold text-gray-900">
          RM {parseFloat(order.totalAmount).toFixed(2)}
        </p>
        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
          <Eye size={16} />
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────
export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const stats = await getDashboardStats();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar space */}
      <div className="hidden md:block w-full xl:w-64 shrink-0" />

      {/* Main content */}
      <main className="flex-1">
        <div className="max-w-full xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {session.username}!
            </h1>
            <p className="text-gray-600">
              Here's what's happening with your store today.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Products"
              value={stats.totalProducts}
              icon={Package}
              subtitle={`${stats.activeProducts} active`}
              color="blue"
            />
            <StatCard
              title="Total Orders"
              value={stats.totalOrders}
              icon={ShoppingBag}
              subtitle={`${stats.completedOrders} completed`}
              color="green"
            />
            <StatCard
              title="Pending Orders"
              value={stats.pendingOrders}
              icon={Clock}
              subtitle="Needs attention"
              color="orange"
            />
            <StatCard
              title="Total Revenue"
              value={`RM ${stats.totalRevenue.toFixed(2)}`}
              icon={TrendingUp}
              subtitle="From completed orders"
              color="purple"
            />
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
            <div className="p-6 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  Unattended Orders
                </h2>
                <p className="text-sm text-gray-600">
                  Orders that require your attention
                </p>
              </div>
              <div className="flex items-center gap-2 text-orange-600">
                <AlertCircle size={20} />
                <span className="font-medium">
                  {stats.pendingOrders} pending
                </span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {stats.recentOrders.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag size={24} className="text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    All caught up!
                  </h3>
                  <p className="text-gray-600">
                    No pending orders at the moment.
                  </p>
                </div>
              ) : (
                <>
                  {stats.recentOrders.map((order) => (
                    <OrderRow key={order.id} order={order} />
                  ))}

                  {stats.recentOrders.length >= 10 && (
                    <div className="text-center pt-4">
                      <Link
                        href="/admin/orders"
                        className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                      >
                        View all orders →
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/admin/products"
              className="p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100">
                  <Package size={20} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Manage Products</p>
                  <p className="text-sm text-gray-600">
                    Add, edit, or remove products
                  </p>
                </div>
              </div>
            </a>

            <a
              href="/admin/orders"
              className="p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-50 text-green-600 rounded-lg group-hover:bg-green-100">
                  <ShoppingBag size={20} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">View Orders</p>
                  <p className="text-sm text-gray-600">
                    Process and track orders
                  </p>
                </div>
              </div>
            </a>

            <a
              href="/admin/analytics"
              className="p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-purple-100">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Analytics</p>
                  <p className="text-sm text-gray-600">
                    View detailed reports
                  </p>
                </div>
              </div>
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
