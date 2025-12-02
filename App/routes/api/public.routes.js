/**
 * @swagger
 * tags:
 *   name: Public
 *   description: Public-facing website pages (landing, CMS, FAQs, blogs, contact)
 */

const router = require("express").Router();
const { validate } = require("../../middlewares/validate");
const PublicController = require("../../controllers/PublicController");
const Joi = require("joi");

// Ticket validation schema
const ticketSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  contactNumber: Joi.string().allow("", null),
  message: Joi.string().min(10).required(),
});

/**
 * @swagger
 * /public/landing:
 *   get:
 *     summary: Get homepage data (banner, how it works, blogs, FAQs)
 *     tags: [Public]
 *     responses:
 *       200:
 *         description: Landing page data returned successfully
 */
router.get("/landing", PublicController.landing);

/**
 * @swagger
 * /public/about:
 *   get:
 *     summary: Get about us page (company overview, mission, vision)
 *     tags: [Public]
 *     responses:
 *       200:
 *         description: About us content returned successfully
 */
router.get("/about", PublicController.about);

/**
 * @swagger
 * /public/cms/{slug}:
 *   get:
 *     summary: Get CMS content by slug (terms, privacy policy, data policy, etc.)
 *     tags: [Public]
 *     parameters:
 *       - name: slug
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         example: "privacy-policy"
 *     responses:
 *       200:
 *         description: CMS content returned successfully
 */
router.get("/cms/:slug", PublicController.cms);

/**
 * @swagger
 * /public/faqs:
 *   get:
 *     summary: Get all FAQs
 *     tags: [Public]
 *     responses:
 *       200:
 *         description: List of FAQs returned successfully
 */
router.get("/faqs", PublicController.faqs);

/**
 * @swagger
 * /public/blogs:
 *   get:
 *     summary: Get list of blogs (latest first)
 *     tags: [Public]
 *     responses:
 *       200:
 *         description: List of blogs returned successfully
 */
router.get("/blogs", PublicController.blogs);

/**
 * @swagger
 * /public/blogs/{slug}:
 *   get:
 *     summary: Get detailed blog content by slug
 *     tags: [Public]
 *     parameters:
 *       - name: slug
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         example: "how-to-manage-assets"
 *     responses:
 *       200:
 *         description: Blog details returned successfully
 */
router.get("/blogs/:slug", PublicController.blogDetail);

/**
 * @swagger
 * components:
 *   schemas:
 *     PublicSupportTicket:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - message
 *       properties:
 *         name:
 *           type: string
 *           example: "John Doe"
 *         email:
 *           type: string
 *           example: "john@example.com"
 *         contactNumber:
 *           type: string
 *           example: "9876543210"
 *         message:
 *           type: string
 *           example: "I need help understanding the subscription plans."
 */

/**
 * @swagger
 * /public/support:
 *   post:
 *     summary: Submit a public support ticket (contact form)
 *     tags: [Public]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PublicSupportTicket'
 *     responses:
 *       200:
 *         description: Ticket created successfully
 */
router.post(
  "/support",
  validate(ticketSchema),
  PublicController.createTicket
);

module.exports = router;
