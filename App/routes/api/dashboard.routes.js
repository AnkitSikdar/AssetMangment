/**
 * @swagger
 * tags:
 *   name: User Dashboard
 *   description: Dashboard data for logged-in users
 */

const router = require("express").Router();
const { auth } = require("../../middlewares/auth");
const DashboardController = require("../../controllers/DashboardController");

/**
 * @swagger
 * /dashboard/user:
 *   get:
 *     summary: Get dashboard data for logged-in user
 *     tags: [User Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data fetched successfully
 */
router.get("/user", auth, DashboardController.userDashboard);

module.exports = router;
