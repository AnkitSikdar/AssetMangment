/**
 * @swagger
 * tags:
 *   name: Assets
 *   description: User asset management (Cash Accounts, Stocks/Shares, etc.)
 */

const router = require("express").Router();
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const { auth } = require("../../middlewares/auth");
const { validate } = require("../../middlewares/validate");
const AssetController = require("../../controllers/AssetController");

// Protect all asset routes
router.use(auth);

/**
 * @swagger
 * /assets/suggestions:
 *   get:
 *     summary: Get asset suggestions (Bank names, investment platforms)
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of suggested asset organizations
 */
router.get("/suggestions", AssetController.suggestions);

/**
 * @swagger
 * /assets/search:
 *   get:
 *     summary: Search user's assets
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Filtered asset list returned
 */
router.get("/search", AssetController.search);

/**
 * @swagger
 * /assets/summary:
 *   get:
 *     summary: Get asset summary (total assets, categories, etc.)
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary of user's asset categories
 */
router.get("/summary", AssetController.summary);

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateAsset:
 *       type: object
 *       required:
 *         - name
 *         - type
 *         - organization
 *         - amount
 *       properties:
 *         name:
 *           type: string
 *           example: HSBC Savings Account
 *         type:
 *           type: string
 *           example: cash
 *         organization:
 *           type: string
 *           example: HSBC
 *         amount:
 *           type: number
 *           example: 5000
 *         notes:
 *           type: string
 *           example: "Primary savings account"
 *
 *     UpdateAsset:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         organization:
 *           type: string
 *         amount:
 *           type: number
 *         notes:
 *           type: string
 *       example:
 *         name: HSBC Premier Account
 *         organization: HSBC
 *         amount: 7000
 *         notes: Updated account info
 *
 *     AssetIdParam:
 *       type: object
 *       required:
 *         - id
 *       properties:
 *         id:
 *           type: string
 *           example: "67abc2349ff12a88123cd567"
 */

/**
 * @swagger
 * /assets:
 *   post:
 *     summary: Create a new asset (Cash Account or Stock/Shares)
 *     tags: [Assets]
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
 *                 $ref: '#/components/schemas/CreateAsset'
 *     responses:
 *       201:
 *         description: Asset created successfully
 */
router.post(
  "/",
  upload.single("doc"),
  validate(AssetController.createSchema, "body"),
  AssetController.create
);

/**
 * @swagger
 * /assets:
 *   get:
 *     summary: List all assets for the logged-in user
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of assets returned
 */
router.get("/", AssetController.list);

/**
 * @swagger
 * /assets/{id}:
 *   put:
 *     summary: Update an existing asset
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/AssetIdParam'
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
 *                 description: Optional updated document
 *               body:
 *                 $ref: '#/components/schemas/UpdateAsset'
 *     responses:
 *       200:
 *         description: Asset updated successfully
 */
router.put(
  "/:id",
  validate(AssetController.idParamSchema, "params"),
  upload.single("doc"),
  validate(AssetController.updateSchema, "body"),
  AssetController.update
);

/**
 * @swagger
 * /assets/{id}:
 *   delete:
 *     summary: Delete an asset
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/AssetIdParam'
 *     responses:
 *       200:
 *         description: Asset removed
 */
router.delete(
  "/:id",
  validate(AssetController.idParamSchema, "params"),
  AssetController.remove
);

/**
 * @swagger
 * /assets/bulk-csv:
 *   post:
 *     summary: Bulk import assets using CSV
 *     description: Upload a CSV file to bulk add multiple assets at once.
 *     tags: [Assets]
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
router.post("/bulk-csv", upload.single("file"), AssetController.bulkInsert);

module.exports = router;
