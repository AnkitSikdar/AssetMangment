/**
 * @swagger
 * tags:
 *   name: Utilities
 *   description: Manage Energy & Water utility accounts
 */

const router = require("express").Router();
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const { auth } = require("../../middlewares/auth");
const { validate } = require("../../middlewares/validate");
const UtilityController = require("../../controllers/UtilityController");

// All utility routes require authentication
router.use(auth);

/**
 * @swagger
 * /utilities/suggestions:
 *   get:
 *     summary: Get utility provider suggestions (Energy & Water)
 *     tags: [Utilities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Suggested utility providers returned
 */
router.get("/suggestions", UtilityController.suggestions);

/**
 * @swagger
 * /utilities/search:
 *   get:
 *     summary: Search utility accounts
 *     tags: [Utilities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Search results returned
 */
router.get("/search", UtilityController.search);

/**
 * @swagger
 * /utilities/summary:
 *   get:
 *     summary: Get utility summary (energy + water)
 *     tags: [Utilities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary returned successfully
 */
router.get("/summary", UtilityController.summary);

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateUtility:
 *       type: object
 *       required:
 *         - provider
 *         - type
 *         - accountNumber
 *       properties:
 *         provider:
 *           type: string
 *           example: "British Gas"
 *         type:
 *           type: string
 *           enum: [energy, water]
 *           example: "energy"
 *         accountNumber:
 *           type: string
 *           example: "BG-ACC-903247"
 *         usage:
 *           type: number
 *           example: 450
 *         notes:
 *           type: string
 *           example: "Monthly bill cycle"
 *
 *     UpdateUtility:
 *       type: object
 *       properties:
 *         provider:
 *           type: string
 *         type:
 *           type: string
 *         accountNumber:
 *           type: string
 *         usage:
 *           type: number
 *         notes:
 *           type: string
 *       example:
 *         provider: "EDF Energy"
 *         usage: 390
 *         notes: "Updated monthly usage"
 *
 *     UtilityIdParam:
 *       type: object
 *       required:
 *         - id
 *       properties:
 *         id:
 *           type: string
 *           example: "67ace123f9bd1288aa34cd92"
 */

/**
 * @swagger
 * /utilities:
 *   post:
 *     summary: Add a new utility account (Energy or Water)
 *     tags: [Utilities]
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
 *                 description: Optional supporting document (bill, statement, etc.)
 *               body:
 *                 $ref: '#/components/schemas/CreateUtility'
 *     responses:
 *       201:
 *         description: Utility account created successfully
 */
router.post(
  "/",
  upload.single("doc"),
  validate(UtilityController.createSchema, "body"),
  UtilityController.create
);

/**
 * @swagger
 * /utilities:
 *   get:
 *     summary: List all utility accounts for the logged-in user
 *     tags: [Utilities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Utility account list returned
 */
router.get("/", UtilityController.list);

/**
 * @swagger
 * /utilities/{id}:
 *   put:
 *     summary: Update a utility account (Energy or Water)
 *     tags: [Utilities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/UtilityIdParam'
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
 *                 $ref: '#/components/schemas/UpdateUtility'
 *     responses:
 *       200:
 *         description: Utility account updated successfully
 */
router.put(
  "/:id",
  validate(UtilityController.idParamSchema, "params"),
  upload.single("doc"),
  validate(UtilityController.updateSchema, "body"),
  UtilityController.update
);

/**
 * @swagger
 * /utilities/{id}:
 *   delete:
 *     summary: Delete a utility account
 *     tags: [Utilities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/UtilityIdParam'
 *     responses:
 *       200:
 *         description: Utility account removed
 */
router.delete(
  "/:id",
  validate(UtilityController.idParamSchema, "params"),
  UtilityController.remove
);

/**
 * @swagger
 * /utilities/bulk-csv:
 *   post:
 *     summary: Bulk upload utility accounts using CSV
 *     description: Upload a CSV to bulk add Energy/Water accounts.
 *     tags: [Utilities]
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
 *         description: CSV processed successfully
 */
router.post(
  "/bulk-csv",
  upload.single("file"),
  UtilityController.bulkInsert
);

module.exports = router;
