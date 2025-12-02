/**
 * @swagger
 * tags:
 *   name: Admin Users
 *   description: Admin-only user management APIs
 */

const router = require("express").Router();
const { auth, adminOnly } = require("../../middlewares/auth");
const AdminUserController = require("../../controllers/AdminUserController");

// Protect all admin routes
router.use(auth, adminOnly);

/**
 * @swagger
 * components:
 *   schemas:
 *     UpdateUser:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         email:
 *           type: string
 *         phone:
 *           type: string
 *         role:
 *           type: string
 *           enum: [user, admin]
 *       example:
 *         name: "Ankit Sikdar"
 *         email: "ankit@gmail.com"
 *         phone: "9876543210"
 *         role: "user"
 */

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: List all users (Admin only)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Returns all user accounts
 */
router.get("/", AdminUserController.list);


/**
 * @swagger
 * /admin/users/{id}:
 *   get:
 *     summary: Get specific user details (Admin only)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: User data fetched successfully
 */
router.get("/:id", AdminUserController.get);


/**
 * @swagger
 * /admin/users/{id}:
 *   put:
 *     summary: Update user details (Admin only)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateUser'
 *     responses:
 *       200:
 *         description: User updated
 */
router.put("/:id", AdminUserController.update);


/**
 * @swagger
 * /admin/users/{id}/block:
 *   put:
 *     summary: Block a user (Admin only)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User blocked successfully
 */
router.put("/:id/block", AdminUserController.block);


/**
 * @swagger
 * /admin/users/{id}/unblock:
 *   put:
 *     summary: Unblock a user (Admin only)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User unblocked successfully
 */
router.put("/:id/unblock", AdminUserController.unblock);


/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     summary: Delete a user (Admin only)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted successfully
 */
router.delete("/:id", AdminUserController.remove);


/**
 * @swagger
 * /admin/users/{id}/history:
 *   get:
 *     summary: Get user activity history (Admin only)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Returns user activity logs
 */
router.get("/:id/history", AdminUserController.getHistory);

module.exports = router;
