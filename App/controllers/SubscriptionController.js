const razorpay = require('../config/razorpay');
const crypto = require('crypto');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const Payment = require('../models/Payment');
const User = require('../models/User');
const transporter = require('../config/mailer'); // Import mail config

// 📧 Send Payment Success Email (outside the class)
const sendPaymentEmail = async (user, payment, plan, expireDate) => {
  try {
    const mailOptions = {
      from: `"Placerly" <${process.env.MAIL_USER}>`,
      to: user.email,
      subject: '🎉 Payment Successful - Subscription Activated',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .detail-row:last-child { border-bottom: none; }
            .label { font-weight: bold; color: #667eea; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
            .footer { text-align: center; margin-top: 30px; color: #888; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Payment Successful!</h1>
              <p>Your subscription is now active</p>
            </div>
            
            <div class="content">
              <p>Hi <strong>${user.name || user.email}</strong>,</p>
              <p>Thank you for subscribing to <strong>${plan.name}</strong>! Your payment has been successfully processed.</p>
              
              <div class="details">
                <h3 style="color: #667eea; margin-top: 0;">Payment Details</h3>
                <div class="detail-row">
                  <span class="label">Plan:</span>
                  <span>${plan.name}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Amount Paid:</span>
                  <span>₹${payment.amount}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Payment ID:</span>
                  <span>${payment.razorpay_payment_id}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Order ID:</span>
                  <span>${payment.razorpay_order_id}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Duration:</span>
                  <span>${plan.duration}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Valid Until:</span>
                  <span>${expireDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              </div>
              
              <p>You can now enjoy all the premium features included in your plan.</p>
              
              <center>
                <a href="${process.env.APP_URL || 'http://localhost:3000'}/dashboard" class="button">Go to Dashboard</a>
              </center>
              
              <div class="footer">
                <p>Need help? Contact us at ${process.env.SUPPORT_EMAIL || process.env.MAIL_USER}</p>
                <p>&copy; ${new Date().getFullYear()} Placerly. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully to:', user.email);
  } catch (error) {
    console.error('❌ Error sending email:', error);
    // Don't throw error - we don't want to fail the payment if email fails
  }
};

class SubscriptionController {
  // ✅ Get all active plans
  static async list(req, res, next) {
    try {
      const plans = await SubscriptionPlan.find({ isActive: true });
      res.render('frontend/subscriptions', { title: 'Subscriptions - Placerly', plans });
    } catch (err) { next(err); }
  }

  // ✅ Create Razorpay Order
  static async createOrder(req, res, next) {
    try {
      const plan = await SubscriptionPlan.findById(req.body.planId);
      if (!plan) throw new Error("Plan not found");

      const options = {
        amount: plan.price * 100,
        currency: "INR",
        receipt: `rcpt_${Date.now()}`
      };

      const order = await razorpay.orders.create(options);

      const payment = await Payment.create({
        user: req.user._id,
        plan: plan._id,
        razorpay_order_id: order.id,
        amount: plan.price,
        currency: "INR"
      });

      res.json({ orderId: order.id, key: process.env.RAZORPAY_KEY_ID, amount: plan.price, plan });
    } catch (err) { next(err); }
  }

  // ✅ Verify Payment
  static async verifyPayment(req, res, next) {
    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      } = req.body;

      // Create SHA256 signature
      const body = razorpay_order_id + "|" + razorpay_payment_id;

      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest("hex");

      // Fetch the payment record
      const payment = await Payment.findOne({ razorpay_order_id }).populate("plan");

      if (!payment) {
        console.log("❌ Payment record not found");
        return res.redirect("/subscription?payment=notfound");
      }

      // 🎉 SUCCESS - Payment Verified
      if (expectedSignature === razorpay_signature) {
        payment.razorpay_payment_id = razorpay_payment_id;
        payment.razorpay_signature = razorpay_signature;
        payment.status = "paid";
        await payment.save();

        console.log("✅ Payment Verified! Updating user subscription...");

        // 🟢 UPDATE USER SUBSCRIPTION
        let durationInDays = 30; // default 1 month

        // If duration is "3 Months", parse automatically
        if (payment.plan.duration.toLowerCase().includes("month")) {
          const number = parseInt(payment.plan.duration);
          durationInDays = number * 30;
        }

        const expireDate = new Date(Date.now() + durationInDays * 24 * 60 * 60 * 1000);

        const user = await User.findByIdAndUpdate(
          payment.user,
          {
            isSubscribed: true,
            subscriptionPlan: payment.plan._id,
            subscriptionEndsAt: expireDate
          },
          { new: true } // Return updated user
        );

        console.log("🎟️ Subscription activated until:", expireDate);

        // 📧 Send email after successful payment
        await sendPaymentEmail(user, payment, payment.plan, expireDate);

        return res.redirect("/dashboard?payment=success");
      }

      // ❌ FAILED - Signature Mismatch
      payment.status = "failed";
      await payment.save();

      console.log("❌ Payment failed: signature mismatch");
      return res.redirect("/subscription?payment=failed");

    } catch (err) {
      console.error("❌ Payment verification error:", err);
      next(err);
    }
  }
}

module.exports = SubscriptionController;