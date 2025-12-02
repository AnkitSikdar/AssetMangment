/**
 * @swagger
 * tags:
 *   name: Profile
 *   description: User profile management, help & support, password change, logout
 */

const router = require("express").Router();
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const { auth } = require("../../middlewares/auth");
const ProfileController = require("../../controllers/ProfileController");

router.use(auth);

console.log("✅ Profile routes loaded successfully");

/**
 * @swagger
 * /profile/me:
 *   get:
 *     summary: Get logged-in user's profile details
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile details returned successfully
 */
router.get("/me", ProfileController.getProfile);

/**
 * @swagger
 * components:
 *   schemas:
 *     UpdateProfile:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           example: "Ankit Sikdar"
 *         email:
 *           type: string
 *           example: "ankit@example.com"
 *         contact:
 *           type: string
 *           example: "9876543210"
 *       example:
 *         name: "Ankit Sikdar"
 *         contact: "9876543210"
 *
 *     ChangePassword:
 *       type: object
 *       required:
 *         - oldPassword
 *         - newPassword
 *       properties:
 *         oldPassword:
 *           type: string
 *           example: "OldPassword123"
 *         newPassword:
 *           type: string
 *           example: "NewPassword123"
 *
 *     SupportRequest:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - contact
 *         - message
 *       properties:
 *         name:
 *           type: string
 *           example: "Ankit Sikdar"
 *         email:
 *           type: string
 *           example: "ankit@example.com"
 *         contact:
 *           type: string
 *           example: "9876543210"
 *         message:
 *           type: string
 *           example: "I need help with subscription payment."
 */

/**
 * @swagger
 * /profile/update:
 *   put:
 *     summary: Update profile details (with optional avatar upload)
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Profile image upload
 *               body:
 *                 $ref: '#/components/schemas/UpdateProfile'
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.put("/update", upload.single("avatar"), ProfileController.updateProfile);

/**
 * @swagger
 * /profile/change-password:
 *   put:
 *     summary: Change password for logged-in user
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePassword'
 *     responses:
 *       200:
 *         description: Password changed successfully
 */
router.put("/change-password", ProfileController.changePassword);

/**
 * @swagger
 * /profile/support:
 *   post:
 *     summary: Submit a help & support request
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SupportRequest'
 *     responses:
 *       200:
 *         description: Support request submitted successfully
 */
router.post("/support", ProfileController.helpAndSupport);

/**
 * @swagger
 * /profile/logout:
 *   post:
 *     summary: Logout the current user (invalidate refresh token & session)
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User logged out successfully
 */
router.post("/logout", ProfileController.logout);

module.exports = router;
