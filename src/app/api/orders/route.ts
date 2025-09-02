import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders, orderItems, products } from '@/db/schema';
import { generateOrderNumber } from '@/db/utils';
import { eq } from 'drizzle-orm';
import { sendCustomerReceipt, sendAdminNotification } from '@/db/email';

export async function POST(request: NextRequest) {
  try {
    const { customerName, customerEmail, customerPhone, address, items, totalAmount } = await request.json();

    const orderNumber = generateOrderNumber();

    // Create order in DB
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

    // Insert order items and get product details for email
    const orderItemsDetails = [];
    for (const item of items) {
      await db.insert(orderItems).values({
        orderId,
        productId: item.id,
        quantity: item.quantity,
        price: item.price.toString(),
      });

      // Get full product details for email
      const [productDetail] = await db
        .select()
        .from(products)
        .where(eq(products.id, item.id));

      orderItemsDetails.push({
        id: productDetail.id,
        name: productDetail.name,
        price: item.price,
        image: productDetail.image,
        quantity: item.quantity,
        totalPrice: (parseFloat(item.price) * item.quantity).toFixed(2),
        category: productDetail.category,
        fit: productDetail.fit,
        sizes: productDetail.sizes as string[] | null,
        material: productDetail.material
      });
    }

    // ✅ Fix: ToyyibPay requires form-urlencoded, not JSON
    const paymentData = {
      userSecretKey: process.env.TOYYIBPAY_SECRET_KEY!,
      categoryCode: process.env.TOYYIBPAY_CATEGORY_CODE!,
      billName: `Order ${orderNumber}`,
      billDescription: `Payment for order ${orderNumber}`,
      billPriceSetting: 1,
      billPayorInfo: 1,
      billAmount: Math.round(totalAmount * 100), // in cents
      billReturnUrl: `${process.env.NEXTAUTH_URL}/payment/result?order=${orderNumber}`,
      billCallbackUrl: `${process.env.NEXTAUTH_URL}/api/payment/callback`,
      billExternalReferenceNo: orderNumber,
      billTo: customerName,
      billEmail: customerEmail,
      billPhone: customerPhone,
      billSplitPayment: 0,
      billSplitPaymentArgs: '',
      billPaymentChannel: '0',
      billContentEmail: `Thank you for your order ${orderNumber}`,
      billChargeToCustomer: 1,
    };

    // Convert JSON → URL-encoded string
    const formBody = Object.entries(paymentData)
      .map(([key, value]) => encodeURIComponent(key) + '=' + encodeURIComponent(String(value)))
      .join('&');

    const paymentResponse = await fetch('https://dev.toyyibpay.com/index.php/api/createBill', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formBody,
    });

    const paymentResult = await paymentResponse.json();

    if (paymentResult[0]?.BillCode) {
      // Save payment ID into DB
      await db.update(orders)
        .set({ paymentId: paymentResult[0].BillCode })
        .where(eq(orders.id, orderId));

      // Send customer receipt email
      try {
        await sendCustomerReceipt({
          customerName,
          customerEmail,
          orderNumber,
          orderItems: orderItemsDetails,
          totalAmount: totalAmount.toString(),
          address,
          customerPhone,
          paymentUrl: `https://dev.toyyibpay.com/${paymentResult[0].BillCode}`
        });
      } catch (emailError) {
        console.error('Failed to send customer receipt:', emailError);
      }

      // Send admin notification
      try {
        await sendAdminNotification({
          orderNumber,
          customerName,
          customerEmail,
          customerPhone,
          address,
          orderItems: orderItemsDetails,
          totalAmount: totalAmount.toString(),
          paymentId: paymentResult[0].BillCode
        });
      } catch (emailError) {
        console.error('Failed to send admin notification:', emailError);
      }

      return NextResponse.json({
        orderNumber,
        paymentUrl: `https://dev.toyyibpay.com/${paymentResult[0].BillCode}`,
      });
    } else {
      return NextResponse.json({
        orderNumber,
        message: 'Order created but payment setup failed',
      });
    }
  } catch (error) {
    console.error('Order error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}