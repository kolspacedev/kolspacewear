import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const { status } = await req.json();
    if (!status) return NextResponse.json({ error: "Status is required" }, { status: 400 });

    await db.update(orders).set({ status }).where(eq(orders.id, Number(params.id)));

    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error("❌ Error updating order:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
