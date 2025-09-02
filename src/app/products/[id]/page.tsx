import { db } from "@/db";
import { products } from "@/db/schema";
import { eq } from "drizzle-orm";
import ProductDetail from "@/components/ProductDetail";
import { notFound } from "next/navigation";

export default async function ProductDetailPage({
  params,
  }: {
  params: Promise<{ id: string }>;
  }) {
 const { id } = await params;
 const productId = Number(id);
  if (isNaN(productId)) {
    notFound();
  }

  const product = await db.query.products.findFirst({
    where: eq(products.id, productId),
  });

  if (!product) {
    notFound();
  }

  return <ProductDetail product={product} />;
}
