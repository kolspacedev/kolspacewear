import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

// GET all products
export async function GET() {
  try {
    const productList = await db
      .select()
      .from(products)
      .orderBy(desc(products.createdAt));
    return NextResponse.json(productList);
  } catch (error) {
    console.error("❌ Error fetching products:", error);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

// CREATE new product
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const [inserted] = await db.insert(products).values(body).returning();
    return NextResponse.json(inserted, { status: 201 });
  } catch (error) {
    console.error("❌ Error creating product:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

// UPDATE product
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    if (!body.id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

    const [updated] = await db
      .update(products)
      .set(body)
      .where(eq(products.id, body.id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("❌ Error updating product:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

// DELETE product
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

    await db.delete(products).where(eq(products.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Error deleting product:", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
