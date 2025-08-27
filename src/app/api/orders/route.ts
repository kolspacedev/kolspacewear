import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders, orderItems, products } from '@/db/schema';
import { generateOrderNumber } from '@/db/utils';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const { customerName, customerEmail, customerPhone, address, items, totalAmount } = await request.json();

    const orderNumber = generateOrderNumber();

    // Create order
    const newOrder = await db.insert(orders).values({
      orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      address,
      totalAmount: totalAmount.toString(),
      status: 'pending',
      paymentStatus: 'pending',
    }).returning();

    const orderId = newOrder[0].id;

    // Create order items
    for (const item of items) {
      await db.insert(orderItems).values({
        orderId,
        productId: item.id,
        quantity: item.quantity,
        price: item.price.toString(),
      });
    }

    // Create ToyyibPay payment
    const paymentData = {
      userSecretKey: process.env.TOYYIBPAY_SECRET_KEY,
      categoryCode: process.env.TOYYIBPAY_CATEGORY_CODE,
      billName: `Order ${orderNumber}`,
      billDescription: `Payment for order ${orderNumber}`,
      billPriceSetting: 1,
      billPayorInfo: 1,
      billAmount: Math.round(totalAmount * 100), // Convert to cents
      billReturnUrl: `${process.env.NEXTAUTH_URL}/payment/success?order=${orderNumber}`,
      billCallbackUrl: `${process.env.NEXTAUTH_URL}/api/payment/callback`,
      billExternalReferenceNo: orderNumber,
      billTo: customerName,
      billEmail: customerEmail,
      billPhone: customerPhone,
      billSplitPayment: 0,
      billSplitPaymentArgs: '',
      billPaymentChannel: '0',
      billContentEmail: `Thank you for your order ${orderNumber}`,
      billChargeToCustomer: 1
    };

    try {
      const paymentResponse = await fetch('https://dev.toyyibpay.com/index.php/api/createBill', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });

      const paymentResult = await paymentResponse.json();

      if (paymentResult[0]?.BillCode) {
        // Update order with payment ID
        await db.update(orders)
          .set({ paymentId: paymentResult[0].BillCode })
          .where(eq(orders.id, orderId));

        return NextResponse.json({
          orderNumber,
          paymentUrl: `https://dev.toyyibpay.com/${paymentResult[0].BillCode}`,
        });
      } else {
        // Payment creation failed, but order is created
        return NextResponse.json({
          orderNumber,
          message: 'Order created but payment setup failed',
        });
      }
    } catch (paymentError) {
      // Payment creation failed, but order is created
      return NextResponse.json({
        orderNumber,
        message: 'Order created but payment setup failed',
      });
    }
  } catch (error) {
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}