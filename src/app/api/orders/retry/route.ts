import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const { orderNumber } = await request.json();

    // Get order from DB
    const order = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber))
      .limit(1);

    if (!order[0]) {
      return NextResponse.json({ message: 'Order not found' }, { status: 404 });
    }

    const o = order[0];

    // Check if order is already paid
    if (o.paymentStatus === 'paid') {
      return NextResponse.json({ 
        message: 'Order already paid',
        orderNumber: o.orderNumber,
        alreadyPaid: true
      });
    }

    // Prepare ToyyibPay bill again - USE SAME RETURN URL AS ORIGINAL
    const paymentData = {
      userSecretKey: process.env.TOYYIBPAY_SECRET_KEY!,
      categoryCode: process.env.TOYYIBPAY_CATEGORY_CODE!,
      billName: `Order ${o.orderNumber}`,
      billDescription: `Retry Payment for order ${o.orderNumber}`,
      billPriceSetting: 1,
      billPayorInfo: 1,
      billAmount: Math.round(Number(o.totalAmount) * 100),
      // ✅ USE SAME RETURN URL AS ORIGINAL ORDER
      billReturnUrl: `${process.env.NEXTAUTH_URL}/payment/result?order=${o.orderNumber}`,
      billCallbackUrl: `${process.env.NEXTAUTH_URL}/api/payment/callback`,
      billExternalReferenceNo: o.orderNumber,
      billTo: o.customerName,
      billEmail: o.customerEmail,
      billPhone: o.customerPhone,
      billSplitPayment: 0,
      billSplitPaymentArgs: '',
      billPaymentChannel: '0',
      billContentEmail: `Retry payment for order ${o.orderNumber}`,
      billChargeToCustomer: 1,
    };

    const formBody = Object.entries(paymentData)
      .map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(String(v)))
      .join('&');

    const paymentResponse = await fetch(
      'https://dev.toyyibpay.com/index.php/api/createBill',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody,
      }
    );

    const paymentResult = await paymentResponse.json();

    if (paymentResult[0]?.BillCode) {
      // Update payment ID (but keep status as pending until actual payment)
      await db
        .update(orders)
        .set({ 
          paymentId: paymentResult[0].BillCode,
          // Keep status and paymentStatus unchanged - let callback/result page update them
        })
        .where(eq(orders.id, o.id));

      return NextResponse.json({
        orderNumber: o.orderNumber,
        paymentUrl: `https://dev.toyyibpay.com/${paymentResult[0].BillCode}`,
        isRetry: true
      });
    } else {
      console.error('ToyyibPay retry failed:', paymentResult);
      return NextResponse.json(
        { 
          message: 'Failed to create retry payment link. Please try again later.',
          error: paymentResult
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Retry error:', error);
    return NextResponse.json({ 
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}