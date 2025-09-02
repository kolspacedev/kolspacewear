import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, products } from "@/db/schema";
import { eq, or, like, inArray } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query) {
      return NextResponse.json(
        { message: "Search query is required" },
        { status: 400 }
      );
    }

    // ✅ Search all matching orders
    const matchedOrders = await db
      .select()
      .from(orders)
      .where(
        or(
          eq(orders.orderNumber, query),
          like(orders.customerEmail, `%${query}%`),
          like(orders.customerPhone, `%${query}%`)
        )
      );

    if (matchedOrders.length === 0) {
      return NextResponse.json(
        { message: "No orders found" },
        { status: 404 }
      );
    }

    // ✅ Collect all order IDs
    const orderIds = matchedOrders.map((o) => o.id);

    // ✅ Fetch all items for those orders
    const allItems = await db
      .select({
        id: orderItems.id,
        orderId: orderItems.orderId,
        productName: products.name,
        quantity: orderItems.quantity,
        price: orderItems.price,
      })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(inArray(orderItems.orderId, orderIds));

    // ✅ Attach items to each order
    const ordersWithItems = matchedOrders.map((order) => ({
      ...order,
      items: allItems.filter((item) => item.orderId === order.id),
    }));

    return NextResponse.json({ orders: ordersWithItems });
  } catch (error) {
    console.error("❌ Error in /api/orders/search:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
