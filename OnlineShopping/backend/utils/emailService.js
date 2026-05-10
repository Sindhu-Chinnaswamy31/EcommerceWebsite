const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const emailTemplates = {
  welcomeEmail: (name, verifyUrl) => ({
    subject: `Welcome to Myntra Clone, ${name}! 🎉`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Arial', sans-serif; margin: 0; padding: 0; background: #f4f4f4; }
          .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #FF3F6C, #FF6B35); padding: 40px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 32px; letter-spacing: 2px; }
          .header p { color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 14px; }
          .body { padding: 40px; }
          .greeting { font-size: 24px; font-weight: bold; color: #333; }
          .message { color: #666; line-height: 1.8; margin: 20px 0; }
          .btn { display: inline-block; background: linear-gradient(135deg, #FF3F6C, #FF6B35); color: white; padding: 14px 32px; border-radius: 25px; text-decoration: none; font-weight: bold; font-size: 16px; margin: 20px 0; }
          .features { display: flex; gap: 15px; margin: 30px 0; }
          .feature { text-align: center; flex: 1; padding: 20px; background: #fff5f7; border-radius: 10px; }
          .feature-icon { font-size: 30px; }
          .feature-text { font-size: 12px; color: #666; margin-top: 8px; }
          .footer { background: #1d1d1d; padding: 30px; text-align: center; }
          .footer p { color: #888; font-size: 12px; margin: 5px 0; }
          .social { margin: 15px 0; }
          .social a { color: #FF3F6C; text-decoration: none; margin: 0 10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>MYNTRA CLONE</h1>
            <p>Women's Fashion Destination</p>
          </div>
          <div class="body">
            <p class="greeting">Hey ${name}! 👋</p>
            <p class="message">
              Welcome to Myntra Clone - your one-stop destination for the latest in women's fashion! 
              We're so excited to have you as part of our style community.
            </p>
            <p class="message">Please verify your email to get started:</p>
            <a href="${verifyUrl}" class="btn">Verify Email Address</a>
            <div class="features">
              <div class="feature">
                <div class="feature-icon">🛍️</div>
                <div class="feature-text">1000+ Brands</div>
              </div>
              <div class="feature">
                <div class="feature-icon">🚚</div>
                <div class="feature-text">Free Delivery</div>
              </div>
              <div class="feature">
                <div class="feature-icon">↩️</div>
                <div class="feature-text">Easy Returns</div>
              </div>
              <div class="feature">
                <div class="feature-icon">💳</div>
                <div class="feature-text">Secure Payment</div>
              </div>
            </div>
            <p class="message" style="font-size: 12px; color: #999;">
              This link expires in 24 hours. If you didn't create an account, please ignore this email.
            </p>
          </div>
          <div class="footer">
            <div class="social">
              <a href="#">Instagram</a>
              <a href="#">Facebook</a>
              <a href="#">Twitter</a>
            </div>
            <p>© 2024 Myntra Clone. All rights reserved.</p>
            <p>This is a portfolio project for demonstration purposes.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  orderConfirmation: (name, order) => ({
    subject: `Order Confirmed! #${order.invoiceNumber} 🎉`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #f4f4f4; }
          .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #FF3F6C, #FF6B35); padding: 40px; text-align: center; color: white; }
          .header h1 { margin: 0; font-size: 28px; }
          .header p { margin: 10px 0 0; opacity: 0.9; }
          .body { padding: 40px; }
          .order-id { background: #fff5f7; border-left: 4px solid #FF3F6C; padding: 15px 20px; border-radius: 5px; margin: 20px 0; }
          .order-id strong { color: #FF3F6C; font-size: 18px; }
          .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          .items-table th { background: #f8f8f8; padding: 12px; text-align: left; font-size: 13px; color: #666; }
          .items-table td { padding: 12px; border-bottom: 1px solid #eee; font-size: 14px; }
          .item-img { width: 60px; height: 75px; object-fit: cover; border-radius: 5px; }
          .total-section { background: #f8f8f8; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .total-row { display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px; color: #666; }
          .total-row.grand { font-size: 18px; font-weight: bold; color: #333; border-top: 2px solid #ddd; padding-top: 12px; margin-top: 12px; }
          .shipping-box { background: #f0fff4; border: 1px solid #90EE90; padding: 15px 20px; border-radius: 8px; margin: 20px 0; }
          .shipping-box h3 { color: #2d7a2d; margin: 0 0 8px; font-size: 14px; }
          .shipping-box p { margin: 4px 0; font-size: 13px; color: #555; }
          .track-btn { display: inline-block; background: linear-gradient(135deg, #FF3F6C, #FF6B35); color: white; padding: 12px 28px; border-radius: 25px; text-decoration: none; font-weight: bold; margin: 20px 0; }
          .footer { background: #1d1d1d; padding: 25px; text-align: center; }
          .footer p { color: #888; font-size: 12px; margin: 5px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Order Confirmed!</h1>
            <p>Thank you for shopping with us, ${name}!</p>
          </div>
          <div class="body">
            <div class="order-id">
              <strong>Order #${order.invoiceNumber}</strong><br>
              <span style="color:#666; font-size:13px;">Placed on ${new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
            </div>
            
            <h3 style="color:#333;">Items Ordered</h3>
            <table class="items-table">
              <tr>
                <th>Product</th>
                <th>Size</th>
                <th>Qty</th>
                <th>Price</th>
              </tr>
              ${order.orderItems.map(item => `
                <tr>
                  <td>${item.name}<br><small style="color:#999">${item.brand || ""}</small></td>
                  <td>${item.size}</td>
                  <td>${item.quantity}</td>
                  <td>₹${item.price.toLocaleString("en-IN")}</td>
                </tr>
              `).join("")}
            </table>

            <div class="total-section">
              <div class="total-row"><span>Subtotal</span><span>₹${order.pricing.subtotal.toLocaleString("en-IN")}</span></div>
              <div class="total-row"><span>Discount</span><span style="color:green">-₹${order.pricing.discount.toLocaleString("en-IN")}</span></div>
              <div class="total-row"><span>Delivery</span><span>${order.pricing.deliveryCharge === 0 ? "FREE" : "₹" + order.pricing.deliveryCharge}</span></div>
              <div class="total-row grand"><span>Total Paid</span><span>₹${order.pricing.totalAmount.toLocaleString("en-IN")}</span></div>
            </div>

            <div class="shipping-box">
              <h3>🚚 Shipping To</h3>
              <p><strong>${order.shippingAddress.name}</strong></p>
              <p>${order.shippingAddress.addressLine1}, ${order.shippingAddress.addressLine2 || ""}</p>
              <p>${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}</p>
              <p>📞 ${order.shippingAddress.phone}</p>
            </div>

            <p style="color:#666; font-size:14px;">Expected delivery: <strong style="color:#333">${order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString("en-IN", { day: "numeric", month: "long" }) : "3-7 business days"}</strong></p>

            <a href="${process.env.FRONTEND_URL}/orders/${order._id}" class="track-btn">Track Your Order</a>
          </div>
          <div class="footer">
            <p>© 2024 Myntra Clone. All rights reserved.</p>
            <p>For support, email us at support@myntraclone.com</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  orderStatusUpdate: (name, order, status) => ({
    subject: `Order Update: ${status} - #${order.invoiceNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #f4f4f4; }
          .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; }
          .header { background: linear-gradient(135deg, #FF3F6C, #FF6B35); padding: 40px; text-align: center; color: white; }
          .body { padding: 40px; }
          .status-badge { display: inline-block; background: #FF3F6C; color: white; padding: 8px 20px; border-radius: 20px; font-weight: bold; font-size: 14px; }
          .track-btn { display: inline-block; background: linear-gradient(135deg, #FF3F6C, #FF6B35); color: white; padding: 12px 28px; border-radius: 25px; text-decoration: none; font-weight: bold; margin: 20px 0; }
          .footer { background: #1d1d1d; padding: 25px; text-align: center; }
          .footer p { color: #888; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Status Update</h1>
            <p>Hi ${name}, your order has been updated!</p>
          </div>
          <div class="body">
            <p>Your order <strong>#${order.invoiceNumber}</strong> status has been updated to:</p>
            <p><span class="status-badge">${status}</span></p>
            <p style="color:#666; margin: 20px 0;">
              ${status === "Shipped" ? "Your order is on its way! 🚚 You can track it below." : ""}
              ${status === "Delivered" ? "Your order has been delivered! 🎉 We hope you love it!" : ""}
              ${status === "Out for Delivery" ? "Your order is out for delivery today! 📦" : ""}
            </p>
            <a href="${process.env.FRONTEND_URL}/orders/${order._id}" class="track-btn">View Order Details</a>
          </div>
          <div class="footer"><p>© 2024 Myntra Clone</p></div>
        </div>
      </body>
      </html>
    `,
  }),

  resetPassword: (name, resetUrl) => ({
    subject: "Password Reset Request - Myntra Clone",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #f4f4f4; }
          .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; }
          .header { background: linear-gradient(135deg, #FF3F6C, #FF6B35); padding: 40px; text-align: center; color: white; }
          .body { padding: 40px; }
          .btn { display: inline-block; background: linear-gradient(135deg, #FF3F6C, #FF6B35); color: white; padding: 14px 32px; border-radius: 25px; text-decoration: none; font-weight: bold; }
          .footer { background: #1d1d1d; padding: 25px; text-align: center; }
          .footer p { color: #888; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header"><h1>🔐 Password Reset</h1></div>
          <div class="body">
            <p>Hi ${name},</p>
            <p style="color:#666; line-height:1.8;">We received a request to reset your password. Click the button below to create a new password. This link expires in 15 minutes.</p>
            <a href="${resetUrl}" class="btn">Reset My Password</a>
            <p style="color:#999; font-size:12px; margin-top:30px;">If you didn't request this, please ignore this email. Your password won't be changed.</p>
          </div>
          <div class="footer"><p>© 2024 Myntra Clone</p></div>
        </div>
      </body>
      </html>
    `,
  }),
};

const sendEmail = async ({ to, templateName, templateData }) => {
  try {
    const template = emailTemplates[templateName](...templateData);
    await transporter.sendMail({
      from: `"${process.env.EMAIL_FROM_NAME}" <${process.env.EMAIL_FROM}>`,
      to,
      subject: template.subject,
      html: template.html,
    });
    console.log(`✉️ Email sent: ${templateName} to ${to}`);
    return true;
  } catch (error) {
    console.error("Email send error:", error.message);
    return false;
  }
};

module.exports = { sendEmail };
