import nodemailer from 'nodemailer';

interface OrderItem {
  id: number;
  name: string;
  price: string;
  image: string;
  quantity: number;
  totalPrice: string;
  category?: string | null;
  fit?: string | null;
  sizes?: string[] | null;
  material?: string | null;
}

interface CustomerReceiptData {
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  orderItems: OrderItem[];
  totalAmount: string;
  address: string;
  customerPhone: string;
  paymentUrl: string;
}

interface AdminNotificationData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  orderItems: OrderItem[];
  totalAmount: string;
  paymentId: string;
}

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD, // Use App Password, not regular password
  },
});

export async function sendCustomerReceipt(data: CustomerReceiptData) {
  const {
    customerName,
    customerEmail,
    orderNumber,
    orderItems,
    totalAmount,
    address,
    customerPhone,
    paymentUrl
  } = data;

  const orderItemsHtml = orderItems.map(item => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 15px 10px; vertical-align: top;">
        <img src="${process.env.NEXTAUTH_URL}${item.image}" alt="${item.name}" 
             style="width: 60px; height: 60px; object-fit: cover; border-radius: 5px;">
      </td>
      <td style="padding: 15px 10px; vertical-align: top;">
        <strong>${item.name}</strong><br>
        ${item.category ? `<small>Category: ${item.category}</small><br>` : ''}
        ${item.fit ? `<small>Fit: ${item.fit}</small><br>` : ''}
        ${item.sizes?.length ? `<small>Sizes: ${item.sizes.join(', ')}</small><br>` : ''}
        ${item.material ? `<small>Material: ${item.material}</small>` : ''}
      </td>
      <td style="padding: 15px 10px; text-align: center; vertical-align: top;">
        ${item.quantity}
      </td>
      <td style="padding: 15px 10px; text-align: right; vertical-align: top;">
        RM ${parseFloat(item.price).toFixed(2)}
      </td>
      <td style="padding: 15px 10px; text-align: right; vertical-align: top;">
        <strong>RM ${item.totalPrice}</strong>
      </td>
    </tr>
  `).join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Order Receipt</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 0; background-color: #f4f4f4;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 20px;">
            <div style="text-align: center; padding: 20px 0; border-bottom: 2px solid #007bff;">
                <h1 style="color: #007bff; margin: 0;">Order Receipt</h1>
                <p style="color: #666; margin: 5px 0;">Thank you for your purchase!</p>
            </div>
            
            <div style="padding: 20px 0;">
                <h2 style="color: #333; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    Order Details
                </h2>
                <p><strong>Order Number:</strong> ${orderNumber}</p>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                <p><strong>Status:</strong> <span style="color: #ffa500;">Pending Payment</span></p>
            </div>

            <div style="padding: 20px 0;">
                <h2 style="color: #333; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    Customer Information
                </h2>
                <p><strong>Name:</strong> ${customerName}</p>
                <p><strong>Email:</strong> ${customerEmail}</p>
                <p><strong>Phone:</strong> ${customerPhone}</p>
                <p><strong>Address:</strong> ${address}</p>
            </div>

            <div style="padding: 20px 0;">
                <h2 style="color: #333; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    Order Items
                </h2>
                <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
                    <thead>
                        <tr style="background-color: #f8f9fa;">
                            <th style="padding: 12px 10px; text-align: left; border-bottom: 2px solid #dee2e6;">Image</th>
                            <th style="padding: 12px 10px; text-align: left; border-bottom: 2px solid #dee2e6;">Product</th>
                            <th style="padding: 12px 10px; text-align: center; border-bottom: 2px solid #dee2e6;">Qty</th>
                            <th style="padding: 12px 10px; text-align: right; border-bottom: 2px solid #dee2e6;">Price</th>
                            <th style="padding: 12px 10px; text-align: right; border-bottom: 2px solid #dee2e6;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orderItemsHtml}
                    </tbody>
                    <tfoot>
                        <tr style="background-color: #f8f9fa;">
                            <td colspan="4" style="padding: 15px 10px; text-align: right; font-weight: bold; border-top: 2px solid #007bff;">
                                Grand Total:
                            </td>
                            <td style="padding: 15px 10px; text-align: right; font-weight: bold; color: #007bff; font-size: 18px; border-top: 2px solid #007bff;">
                                RM ${parseFloat(totalAmount).toFixed(2)}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <div style="text-align: center; padding: 30px 0; background-color: #f8f9fa; margin: 20px 0; border-radius: 5px;">
                <h3 style="color: #333; margin-bottom: 15px;">Complete Your Payment</h3>
                <a href="${paymentUrl}" 
                   style="display: inline-block; background-color: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 10px;">
                    Pay Now - RM ${parseFloat(totalAmount).toFixed(2)}
                </a>
                <p style="color: #666; margin-top: 15px; font-size: 14px;">
                    Click the button above to complete your payment securely via ToyyibPay
                </p>
            </div>

            <div style="text-align: center; padding: 20px 0; border-top: 1px solid #eee; color: #666; font-size: 14px;">
                <p>If you have any questions, please contact our support team.</p>
                <p>Thank you for shopping with us!</p>
            </div>
        </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: customerEmail,
    subject: `Order Receipt - ${orderNumber}`,
    html: htmlContent,
  };

  await transporter.sendMail(mailOptions);
}

export async function sendAdminNotification(data: AdminNotificationData) {
  const {
    orderNumber,
    customerName,
    customerEmail,
    customerPhone,
    address,
    orderItems,
    totalAmount,
    paymentId
  } = data;

  const orderItemsHtml = orderItems.map(item => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 10px; vertical-align: top;">
        <img src="${process.env.NEXTAUTH_URL}${item.image}" alt="${item.name}" 
             style="width: 50px; height: 50px; object-fit: cover; border-radius: 3px;">
      </td>
      <td style="padding: 10px; vertical-align: top;">
        <strong>${item.name}</strong><br>
        <small>ID: ${item.id}</small><br>
        ${item.category ? `<small>Category: ${item.category}</small><br>` : ''}
        ${item.fit ? `<small>Fit: ${item.fit}</small><br>` : ''}
        ${item.sizes?.length ? `<small>Sizes: ${item.sizes.join(', ')}</small>` : ''}
      </td>
      <td style="padding: 10px; text-align: center;">
        ${item.quantity}
      </td>
      <td style="padding: 10px; text-align: right;">
        RM ${parseFloat(item.price).toFixed(2)}
      </td>
      <td style="padding: 10px; text-align: right;">
        <strong>RM ${item.totalPrice}</strong>
      </td>
    </tr>
  `).join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; background-color: #f4f4f4;">
        <div style="max-width: 700px; margin: 0 auto; background-color: #ffffff; padding: 20px; border-radius: 5px;">
            <div style="text-align: center; padding: 20px 0; border-bottom: 2px solid #dc3545;">
                <h1 style="color: #dc3545; margin: 0;">🔔 New Order Alert</h1>
                <p style="color: #666; margin: 5px 0;">A new order has been placed</p>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; padding: 20px 0;">
                <div>
                    <h3 style="color: #333; margin-bottom: 15px;">📋 Order Information</h3>
                    <p><strong>Order Number:</strong> ${orderNumber}</p>
                    <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
                    <p><strong>Payment ID:</strong> ${paymentId}</p>
                    <p><strong>Status:</strong> <span style="color: #ffa500;">⏳ Pending Payment</span></p>
                </div>
                
                <div>
                    <h3 style="color: #333; margin-bottom: 15px;">👤 Customer Details</h3>
                    <p><strong>Name:</strong> ${customerName}</p>
                    <p><strong>Email:</strong> <a href="mailto:${customerEmail}">${customerEmail}</a></p>
                    <p><strong>Phone:</strong> <a href="tel:${customerPhone}">${customerPhone}</a></p>
                </div>
            </div>

            <div style="padding: 20px 0;">
                <h3 style="color: #333; margin-bottom: 15px;">📍 Delivery Address</h3>
                <p style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 0;">
                    ${address}
                </p>
            </div>

            <div style="padding: 20px 0;">
                <h3 style="color: #333; margin-bottom: 15px;">🛒 Order Items</h3>
                <table style="width: 100%; border-collapse: collapse; margin: 15px 0; border: 1px solid #dee2e6;">
                    <thead>
                        <tr style="background-color: #343a40; color: white;">
                            <th style="padding: 12px 10px; text-align: left;">Image</th>
                            <th style="padding: 12px 10px; text-align: left;">Product</th>
                            <th style="padding: 12px 10px; text-align: center;">Qty</th>
                            <th style="padding: 12px 10px; text-align: right;">Price</th>
                            <th style="padding: 12px 10px; text-align: right;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orderItemsHtml}
                    </tbody>
                    <tfoot>
                        <tr style="background-color: #dc3545; color: white;">
                            <td colspan="4" style="padding: 15px 10px; text-align: right; font-weight: bold;">
                                💰 TOTAL AMOUNT:
                            </td>
                            <td style="padding: 15px 10px; text-align: right; font-weight: bold; font-size: 18px;">
                                RM ${parseFloat(totalAmount).toFixed(2)}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <div style="text-align: center; padding: 20px; background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px; margin: 20px 0;">
                <h4 style="color: #856404; margin: 0 0 10px 0;">⚡ Action Required</h4>
                <p style="color: #856404; margin: 0;">
                    Please prepare the items for shipment once payment is confirmed.
                </p>
            </div>

            <div style="text-align: center; padding: 20px 0; border-top: 1px solid #eee; color: #666; font-size: 12px;">
                <p>This is an automated notification from your e-commerce system.</p>
                <p>Timestamp: ${new Date().toISOString()}</p>
            </div>
        </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: process.env.ADMIN_EMAIL, // Add this to your .env
    subject: `🚨 New Order Alert - ${orderNumber}`,
    html: htmlContent,
  };

  await transporter.sendMail(mailOptions);
}

export async function sendPaymentConfirmation(data: {
  customerEmail: string;
  customerName: string;
  orderNumber: string;
  amount: string;
}) {
  const { customerEmail, customerName, orderNumber, amount } = data;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; background-color: #f4f4f4;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 20px; border-radius: 5px;">
            <div style="text-align: center; padding: 20px 0; border-bottom: 2px solid #28a745;">
                <h1 style="color: #28a745; margin: 0;">✅ Payment Confirmed!</h1>
                <p style="color: #666; margin: 5px 0;">Your order is now being processed</p>
            </div>
            
            <div style="padding: 20px 0; text-align: center;">
                <h2 style="color: #333;">Dear ${customerName},</h2>
                <p style="font-size: 16px; color: #666; margin: 20px 0;">
                    We've successfully received your payment for order <strong>${orderNumber}</strong>.
                </p>
                
                <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
                    <h3 style="color: #28a745; margin: 0 0 10px 0;">Payment Details</h3>
                    <p style="margin: 5px 0;"><strong>Order Number:</strong> ${orderNumber}</p>
                    <p style="margin: 5px 0;"><strong>Amount Paid:</strong> RM ${parseFloat(amount).toFixed(2)}</p>
                    <p style="margin: 5px 0;"><strong>Payment Date:</strong> ${new Date().toLocaleString()}</p>
                    <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: #28a745;">✅ Confirmed</span></p>
                </div>
                
                <p style="color: #666; margin: 20px 0;">
                    Your order is now being prepared for shipment. You will receive another email with tracking information once your order has been dispatched.
                </p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.NEXTAUTH_URL}/check-order" 
                       style="display: inline-block; background-color: #007bff; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        Track Your Order
                    </a>
                </div>
            </div>

            <div style="text-align: center; padding: 20px 0; border-top: 1px solid #eee; color: #666; font-size: 14px;">
                <p>Thank you for your business!</p>
                <p>If you have any questions, please don't hesitate to contact us.</p>
            </div>
        </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: customerEmail,
    subject: `Payment Confirmed - Order ${orderNumber}`,
    html: htmlContent,
  };

  await transporter.sendMail(mailOptions);
}
