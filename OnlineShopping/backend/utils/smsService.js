const twilio = require("twilio");

let client;
try {
  client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
} catch (e) {
  console.warn("Twilio not configured:", e.message);
}

const smsTemplates = {
  orderConfirmed: (orderNumber, amount) =>
    `Myntra Clone: Your order #${orderNumber} is confirmed! Amount: ₹${amount}. Track your order on the app. Thank you for shopping! 🛍️`,

  orderShipped: (orderNumber, trackingId) =>
    `Myntra Clone: Order #${orderNumber} has been shipped! Tracking ID: ${trackingId}. Expected delivery in 2-3 days. Track now on the app! 🚚`,

  outForDelivery: (orderNumber) =>
    `Myntra Clone: Great news! Your order #${orderNumber} is out for delivery today. Please keep your phone handy. 📦`,

  orderDelivered: (orderNumber) =>
    `Myntra Clone: Your order #${orderNumber} has been delivered! We hope you love it. Rate your experience on the app. ⭐`,

  orderCancelled: (orderNumber, refundAmount) =>
    `Myntra Clone: Order #${orderNumber} has been cancelled. Refund of ₹${refundAmount} will be processed in 5-7 business days.`,

  otp: (otp) =>
    `Myntra Clone: Your OTP is ${otp}. Valid for 10 minutes. Do not share this with anyone. - Team Myntra Clone`,

  welcomeSMS: (name) =>
    `Hi ${name}! Welcome to Myntra Clone 🎉 Discover the latest women's fashion. Happy Shopping! Download app for exclusive offers.`,
};

const sendSMS = async ({ to, templateName, templateData }) => {
  try {
    if (!client) {
      console.warn("Twilio client not initialized. SMS not sent.");
      return false;
    }
    // Format Indian phone number
    const formattedPhone = to.startsWith("+") ? to : `+91${to}`;
    const message = smsTemplates[templateName](...templateData);

    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedPhone,
    });
    console.log(`📱 SMS sent: ${templateName} to ${formattedPhone}`);
    return true;
  } catch (error) {
    console.error("SMS send error:", error.message);
    return false;
  }
};

module.exports = { sendSMS };
