import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { sendPaymentConfirmation } from '@/db/email';

export async function POST(request: NextRequest) {
  try {
    const { orderNumber, statusId, billCode, transactionId } = await request.json();
    
    console.log('Manual status update:', { orderNumber, statusId, billCode, transactionId });

    if (!orderNumber || !statusId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Find the order
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber));

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    let paymentStatus = 'pending';
    let orderStatus = 'pending';

    // Update status based on ToyyibPay response
    if (statusId === '1') {
      // Payment successful
      paymentStatus = 'paid';
      orderStatus = 'confirmed';
      
      console.log('Payment confirmed for order:', orderNumber);
      
      // Send payment confirmation email only if not already sent
      if (order.paymentStatus !== 'paid') {
        try {
          await sendPaymentConfirmation({
            customerEmail: order.customerEmail,
            customerName: order.customerName,
            orderNumber: order.orderNumber,
            amount: order.totalAmount
          });
          console.log('Payment confirmation email sent');
        } catch (emailError) {
          console.error('Failed to send payment confirmation:', emailError);
        }
      }
    } else if (statusId === '2') {
      // Payment pending
      paymentStatus = 'pending';
      orderStatus = 'pending';
    } else {
      // Payment failed
      paymentStatus = 'failed';
      orderStatus = 'cancelled';
    }

    // Update order in database
    const updatedOrder = await db
      .update(orders)
      .set({
        paymentStatus,
        status: orderStatus
      })
      .where(eq(orders.id, order.id))
      .returning();

    console.log('Order updated:', updatedOrder[0]);

    return NextResponse.json({ 
      success: true,
      message: 'Payment status updated successfully',
      data: updatedOrder[0]
    });

  } catch (error) {
    console.error('Payment status update error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}