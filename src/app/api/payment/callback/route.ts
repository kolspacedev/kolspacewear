import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { billcode, order_id, status_id } = body;

    // Update order payment status based on ToyyibPay response
    const paymentStatus = status_id === '1' ? 'completed' : 'failed';
    const orderStatus = status_id === '1' ? 'confirmed' : 'pending';

    await db.update(orders)
      .set({
        paymentStatus,
        status: orderStatus,
      })
      .where(eq(orders.orderNumber, order_id));

    return NextResponse.json({ message: 'Payment status updated' });
  } catch (error) {
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}