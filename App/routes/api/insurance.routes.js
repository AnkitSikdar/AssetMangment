/**
 * @swagger
 * tags:
 *   name: Insurances
 *   description: Manage Life & Home Insurance accounts
 */

const router = require("express").Router();
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const { auth } = require("../../middlewares/auth");
const { validate } = require("../../middlewares/validate");
const InsuranceController = require("../../controllers/InsuranceController");

// All routes protected
router.use(auth);

/**
 * @swagger
 * /insurances/suggestions:
 *   get:
 *     summary: Get insurance suggestions (Life & Home providers)
 *     tags: [Insurances]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of suggested insurance organizations
 */
router.get("/suggestions", InsuranceController.suggestions);

/**
 * @swagger
 * /insurances/search:
 *   get:
 *     summary: Search user's insurance accounts
 *     tags: [Insurances]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Search results returned
 */
router.get("/search", InsuranceController.search);

/**
 * @swagger
 * /insurances/summary:
 *   get:
 *     summary: Get insurance summary (life + home)
 *     tags: [Insurances]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary of insurance categories
 */
router.get("/summary", InsuranceController.summary);

/**
 * @swagger
 * components:
 *   schemas:
 *     UpdateInsurance:
 *       type: object
 *       properties:
 *         provider:
 *           type: string
 *           example: "Aviva"
 *         policyType:
 *           type: string
 *           example: "life"
 *         policyNumber:
 *           type: string
 *           example: "LIFE-98234"
 *         coverageAmount:
 *           type: number
 *           example: 250000
 *         premium:
 *           type: number
 *           example: 1200
 *         notes:
 *           type: string
 *           example: "Updated premium details"
 *
 *     InsuranceIdParam:
 *       type: object
 *       required:
 *         - id
 *       properties:
 *         id:
 *           type: string
 *           example: "67ac34f98dc12d99123ef8aa"
 */

/**
 * @swagger
 * /insurances:
 *   get:
 *     summary: List all insurance accounts of the logged-in user
 *     tags: [Insurances]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of insurance accounts returned
 */
router.get("/", InsuranceController.list);

/**
 * @swagger
 * /insurances/{id}:
 *   put:
 *     summary: Update an insurance record
 *     tags: [Insurances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/InsuranceIdParam'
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
 *                 description: Optional updated insurance document
 *               body:
 *                 $ref: '#/components/schemas/UpdateInsurance'
 *     responses:
 *       200:
 *         description: Insurance record updated successfully
 */
router.put(
  "/:id",
  validate(InsuranceController.idParamSchema, "params"),
  upload.single("doc"),
  validate(InsuranceController.updateSchema, "body"),
  InsuranceController.update
);

/**
 * @swagger
 * /insurances/{id}:
 *   delete:
 *     summary: Delete an insurance record
 *     tags: [Insurances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/InsuranceIdParam'
 *     responses:
 *       200:
 *         description: Insurance record deleted
 */
router.delete(
  "/:id",
  validate(InsuranceController.idParamSchema, "params"),
  InsuranceController.remove
);

/**
 * @swagger
 * /insurances/bulk-csv:
 *   post:
 *     summary: Bulk insert insurance data using CSV
 *     description: Upload a CSV file to bulk create insurance records.
 *     tags: [Insurances]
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
 *                 description: CSV file to import
 *     responses:
 *       200:
 *         description: CSV uploaded and processed successfully
 */
router.post(
  "/bulk-csv",
  upload.single("file"),
  InsuranceController.bulkInsert
);

module.exports = router;
