import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { orders, orderItems, products } from '@/lib/schema';
import { eq, or, like } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json(
        { message: 'Search query is required' },
        { status: 400 }
      );
    }

    // Search by order number, email, or phone
    const order = await db.select()
      .from(orders)
      .where(
        or(
          eq(orders.orderNumber, query),
          like(orders.customerEmail, `%${query}%`),
          like(orders.customerPhone, `%${query}%`)
        )
      )
      .limit(1);

    if (order.length === 0) {
      return NextResponse.json(
        { message: 'Order not found' },
        { status: 404 }
      );
    }

    // Get order items
    const items = await db.select({
      id: orderItems.id,
      productName: products.name,
      quantity: orderItems.quantity,
      price: orderItems.price,
    })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order[0].id));

    return NextResponse.json({
      order: {
        ...order[0],
        items,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}