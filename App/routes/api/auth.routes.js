/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication APIs
 */

const router = require("express").Router();
const { validate } = require("../../middlewares/validate");
const { auth } = require("../../middlewares/auth");
const { refreshToken } = require("../../middlewares/auth");
const AuthController = require("../../controllers/AuthController");

/**
 * @swagger
 * components:
 *   schemas:
 *     Register:
 *       type: object
 *       required: [name, email, password]
 *       properties:
 *         name:
 *           type: string
 *         email:
 *           type: string
 *         password:
 *           type: string
 *       example:
 *         name: Ankit Sikdar
 *         email: ankit@gmail.com
 *         password: Test@123
 *
 *     Login:
 *       type: object
 *       required: [email, password]
 *       properties:
 *         email:
 *           type: string
 *         password:
 *           type: string
 *       example:
 *         email: ankit@gmail.com
 *         password: Test@123
 *
 *     OTPRequest:
 *       type: object
 *       required: [phone]
 *       properties:
 *         phone:
 *           type: string
 *       example:
 *         phone: "9876543210"
 *
 *     OTPVerify:
 *       type: object
 *       required: [phone, otp]
 *       properties:
 *         phone:
 *           type: string
 *         otp:
 *           type: string
 *       example:
 *         phone: "9876543210"
 *         otp: "123456"
 *
 *     ForgotPassword:
 *       type: object
 *       required: [email]
 *       properties:
 *         email:
 *           type: string
 *       example:
 *         email: ankit@gmail.com
 *
 *     ResetPassword:
 *       type: object
 *       required: [email, otp, newPassword]
 *       properties:
 *         email:
 *           type: string
 *         otp:
 *           type: string
 *         newPassword:
 *           type: string
 *       example:
 *         email: ankit@gmail.com
 *         otp: 123456
 *         newPassword: Test@123
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Register'
 *     responses:
 *       201:
 *         description: User created successfully
 */
router.post("/register", validate(AuthController.registerSchema), AuthController.register);


/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login using email + password
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Login'
 *     responses:
 *       200:
 *         description: Login success
 */
router.post("/login", validate(AuthController.loginSchema), AuthController.login);


/**
 * @swagger
 * /auth/request-otp:
 *   post:
 *     summary: Request OTP for phone login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/OTPRequest'
 *     responses:
 *       200:
 *         description: OTP sent
 */
router.post("/request-otp", validate(AuthController.requestOtpSchema), AuthController.requestOtp);


/**
 * @swagger
 * /auth/verify-otp:
 *   post:
 *     summary: Verify OTP and login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/OTPVerify'
 *     responses:
 *       200:
 *         description: OTP verified
 */
router.post("/verify-otp", validate(AuthController.verifyOtpSchema), AuthController.verifyOtp);


/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     summary: Forgot password (send OTP to email)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPassword'
 *     responses:
 *       200:
 *         description: OTP sent
 */
router.post("/forgot-password", validate(AuthController.forgotSchema), AuthController.forgotPassword);


/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     summary: Reset password using OTP
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPassword'
 *     responses:
 *       200:
 *         description: Password reset success
 */
router.post("/reset-password", validate(AuthController.resetSchema), AuthController.resetPassword);


/**
 * @swagger
 * /auth/change-password:
 *   put:
 *     summary: Change password (Authorized users only)
 *     security:
 *       - bearerAuth: []
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Password changed
 */
router.put("/change-password", auth, validate(AuthController.changePasswordSchema), AuthController.changePassword);


/**
 * @swagger
 * /auth/refresh-token:
 *   post:
 *     summary: Refresh JWT token
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: New token generated
 */
router.post("/refresh-token", refreshToken);

module.exports = router;
