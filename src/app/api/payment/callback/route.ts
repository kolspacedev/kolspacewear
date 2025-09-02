import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { sendPaymentConfirmation } from '@/db/email';

export async function POST(request: NextRequest) {
  try {
    // Log all incoming data
    const body = await request.text();
    console.log('Raw callback body:', body);
    
    // Parse form data
    const formData = new URLSearchParams(body);
    const callbackData = Object.fromEntries(formData);
    console.log('Parsed callback data:', callbackData);
    
    const billCode = callbackData.billcode;
    const status = callbackData.status_id || callbackData.status;
    const orderNumber = callbackData.order_id || callbackData.billExternalReferenceNo;
    const amount = formData.get('amount') as string;
    const reason = formData.get('reason') as string;
    
    console.log('Payment callback received:', {
      billCode,
      status,
      orderNumber,
      amount,
      reason
    });

    if (!orderNumber) {
      return NextResponse.json({ error: 'Missing order number' }, { status: 400 });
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
    if (status === '1') {
      // Payment successful
      paymentStatus = 'paid';
      orderStatus = 'confirmed';
      
      // Send payment confirmation email
      try {
        await sendPaymentConfirmation({
          customerEmail: order.customerEmail,
          customerName: order.customerName,
          orderNumber: order.orderNumber,
          amount: order.totalAmount
        });
      } catch (emailError) {
        console.error('Failed to send payment confirmation:', emailError);
      }
    } else if (status === '2') {
      // Payment pending
      paymentStatus = 'pending';
      orderStatus = 'pending';
    } else {
      // Payment failed
      paymentStatus = 'failed';
      orderStatus = 'cancelled';
    }

    // Update order in database
    await db
      .update(orders)
      .set({
        paymentStatus,
        status: orderStatus
      })
      .where(eq(orders.id, order.id));

    return NextResponse.json({ 
      success: true,
      message: 'Payment status updated successfully' 
    });

  } catch (error) {
    console.error('Payment callback error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}