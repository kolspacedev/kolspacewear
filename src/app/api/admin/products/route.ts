import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { products } from '@/db/schema';
import { desc } from 'drizzle-orm';

// GET /api/products - Get all products
export async function GET() {
  try {
    const allProducts = await db
      .select()
      .from(products)
      .orderBy(desc(products.createdAt));

    return NextResponse.json({
      data: allProducts,
      message: 'Products fetched successfully'
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// POST /api/products - Create new product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const { name, price, image, gallery } = body;
    if (!name || !price || !image || !gallery || gallery.length === 0) {
      return NextResponse.json(
        { error: 'Name, price, image, and gallery are required' },
        { status: 400 }
      );
    }

    // Convert string values to appropriate types
    const productData = {
      ...body,
      price: parseFloat(body.price),
      weight: body.weight ? parseFloat(body.weight) : null,
      stock: body.stock ? parseFloat(body.stock) : null,
      preOrderClose: body.preOrderClose || null,
      sizes: body.sizes || [],
      gallery: Array.isArray(body.gallery) ? body.gallery : []
    };

    const [newProduct] = await db
      .insert(products)
      .values(productData)
      .returning();

    return NextResponse.json({
      data: newProduct,
      message: 'Product created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}