import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";

// --- PUT handler for /api/admin/orders/[id] ---
/**
 * Next.js 15 typegen currently mis-types the `context` param for route handlers.
 * We explicitly ignore the type check here but still validate everything inside.
 */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { status, trackingNumber } = await req.json();

    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid order ID" },
        { status: 400 }
      );
    }

    // Ensure at least one field is provided
    if (!status && !trackingNumber) {
      return NextResponse.json(
        { error: "Either status or trackingNumber is required" },
        { status: 400 }
      );
    }

    // Build update payload dynamically
    const updateData: Partial<typeof orders.$inferInsert> = {};
    if (status) updateData.status = status;
    if (trackingNumber) updateData.trackingNumber = trackingNumber;

    await db
      .update(orders)
      .set(updateData)
      .where(eq(orders.id, id));

    return NextResponse.json({ success: true, ...updateData });
  } catch (error) {
    console.error("❌ Error updating order:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}

// --- OPTIONAL: GET handler for same route (/api/admin/orders/[id]) ---
export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid order ID" },
        { status: 400 }
      );
    }

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, id));

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("❌ Error fetching order:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}
