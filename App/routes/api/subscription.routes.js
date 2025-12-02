/**
 * @swagger
 * tags:
 *   name: Subscription
 *   description: Subscription plans & payment APIs
 */

const router = require("express").Router();
const { auth } = require("../../middlewares/auth");
const SubscriptionController = require("../../controllers/SubscriptionController");

/**
 * @swagger
 * components:
 *   schemas:
 *     RazorpayOrderRequest:
 *       type: object
 *       required: [planId]
 *       properties:
 *         planId:
 *           type: string
 *       example:
 *         planId: "67ab4cdf90a23b12e4abc901"
 *
 *     VerifyPayment:
 *       type: object
 *       required:
 *         - razorpay_order_id
 *         - razorpay_payment_id
 *         - razorpay_signature
 *       properties:
 *         razorpay_order_id:
 *           type: string
 *         razorpay_payment_id:
 *           type: string
 *         razorpay_signature:
 *           type: string
 *       example:
 *         razorpay_order_id: "order_Ld8y9HkNyu1abc"
 *         razorpay_payment_id: "pay_Ld8zaYk7u4abc"
 *         razorpay_signature: "3bfa4b12c94057d02a835f50..."
 */


/**
 * @swagger
 * /subscription/subscriptions:
 *   get:
 *     summary: Get all active subscription plans
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Returns list of subscription plans
 */
router.get("/subscriptions", auth, SubscriptionController.list);


/**
 * @swagger
 * /subscription/create-order:
 *   post:
 *     summary: Create Razorpay payment order
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RazorpayOrderRequest'
 *     responses:
 *       200:
 *         description: Razorpay order created successfully
 */
router.post("/create-order", auth, SubscriptionController.createOrder);


/**
 * @swagger
 * /subscription/verify-payment:
 *   post:
 *     summary: Verify Razorpay payment signature
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VerifyPayment'
 *     responses:
 *       200:
 *         description: Payment verified successfully
 */
router.post("/verify-payment", auth, SubscriptionController.verifyPayment);


module.exports = router;
