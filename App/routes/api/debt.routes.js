/**
 * @swagger
 * tags:
 *   name: Debts
 *   description: User debt management (Credit Cards & Mortgage Accounts)
 */

const router = require("express").Router();
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const { auth } = require("../../middlewares/auth");
const { validate } = require("../../middlewares/validate");
const DebtController = require("../../controllers/DebtController");

// Protect all debt routes
router.use(auth);

/**
 * @swagger
 * /debts/suggestions:
 *   get:
 *     summary: Get debt suggestions (Credit card companies, mortgage lenders)
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of suggested organizations
 */
router.get("/suggestions", DebtController.suggestions);

/**
 * @swagger
 * /debts/search:
 *   get:
 *     summary: Search user's debts
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Filtered debt results
 */
router.get("/search", DebtController.search);

/**
 * @swagger
 * /debts/summary:
 *   get:
 *     summary: Get debt summary (credit card total, mortgage total)
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary returned successfully
 */
router.get("/summary", DebtController.summary);

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateDebt:
 *       type: object
 *       required:
 *         - type
 *         - organization
 *         - amount
 *       properties:
 *         type:
 *           type: string
 *           example: "credit-card"
 *         organization:
 *           type: string
 *           example: "American Express"
 *         amount:
 *           type: number
 *           example: 1200
 *         notes:
 *           type: string
 *           example: "Monthly bill"
 *
 *     UpdateDebt:
 *       type: object
 *       properties:
 *         organization:
 *           type: string
 *         amount:
 *           type: number
 *         notes:
 *           type: string
 *       example:
 *         organization: "HSBC"
 *         amount: 900
 *         notes: "Updated repayment"
 *
 *     DebtIdParam:
 *       type: object
 *       required:
 *         - id
 *       properties:
 *         id:
 *           type: string
 *           example: "67ac23f98bd12c4467cd98ab"
 */

/**
 * @swagger
 * /debts:
 *   post:
 *     summary: Create a new debt (Credit Card or Mortgage)
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               doc:
 *                 type: string
 *                 format: binary
 *                 description: Optional document (PDF/Image)
 *               body:
 *                 $ref: '#/components/schemas/CreateDebt'
 *     responses:
 *       201:
 *         description: Debt recorded successfully
 */
router.post(
  "/",
  upload.single("doc"),
  validate(DebtController.createSchema, "body"),
  DebtController.create
);

/**
 * @swagger
 * /debts:
 *   get:
 *     summary: List all debts for the logged-in user
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of debts returned
 */
router.get("/", DebtController.list);

/**
 * @swagger
 * /debts/{id}:
 *   put:
 *     summary: Update an existing debt
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/DebtIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               doc:
 *                 type: string
 *                 format: binary
 *               body:
 *                 $ref: '#/components/schemas/UpdateDebt'
 *     responses:
 *       200:
 *         description: Debt updated successfully
 */
router.put(
  "/:id",
  validate(DebtController.idParamSchema, "params"),
  upload.single("doc"),
  validate(DebtController.updateSchema, "body"),
  DebtController.update
);

/**
 * @swagger
 * /debts/{id}:
 *   delete:
 *     summary: Delete a debt
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/DebtIdParam'
 *     responses:
 *       200:
 *         description: Debt removed successfully
 */
router.delete(
  "/:id",
  validate(DebtController.idParamSchema, "params"),
  DebtController.remove
);

/**
 * @swagger
 * /debts/bulk-csv:
 *   post:
 *     summary: Bulk import debts using CSV
 *     description: Upload a CSV file to bulk add multiple debt records at once.
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV file
 *     responses:
 *       200:
 *         description: CSV upload processed successfully
 */
router.post("/bulk-csv", upload.single("file"), DebtController.bulkInsert);

module.exports = router;
