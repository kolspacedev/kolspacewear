import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    const body = await req.json();

    const updated = await db
      .update(products)
      .set({
        name: body.name,
        price: body.price,
        image: body.image,
        gallery: body.gallery,
        description: body.description,
        category: body.category,
        fit: body.fit,
        sizes: body.sizes,
        isActive: body.isActive,
        material: body.material,
        weight: body.weight,
        stock: body.stock,
        preOrderClose: body.preOrderClose
          ? new Date(body.preOrderClose)
          : null,
        isPreOrder: body.isPreOrder,
      })
      .where(eq(products.id, id))
      .returning();

    if (!updated[0]) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error("❌ Error updating product:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);

    const deleted = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();

    if (!deleted[0]) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Error deleting product:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
