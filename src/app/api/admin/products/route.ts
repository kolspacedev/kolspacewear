import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const productList = await db
      .select()
      .from(products)
      .orderBy(desc(products.createdAt));

    return NextResponse.json(productList);
  } catch (error) {
    console.error("❌ Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const newProduct = await db
      .insert(products)
      .values({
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
      .returning();

    return NextResponse.json(newProduct[0]);
  } catch (error) {
    console.error("❌ Error creating product:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
