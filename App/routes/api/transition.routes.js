const router = require('express').Router();
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

const { auth } = require('../../middlewares/auth');
const { validate } = require('../../middlewares/validate');
const TransitionController = require('../../controllers/TransitionController');

router.use(auth);

// Search & Summary
router.get('/search', TransitionController.search);
router.get('/summary', TransitionController.summary);

// CREATE
router.post(
  '/',
  validate(TransitionController.createSchema, 'body'),
  TransitionController.create
);

// LIST (grouped)
router.get('/', TransitionController.list);

// UPDATE
router.put(
  '/:id',
  validate(TransitionController.idParamSchema, 'params'),
  validate(TransitionController.updateSchema, 'body'),
  TransitionController.update
);

// DELETE
router.delete(
  '/:id',
  validate(TransitionController.idParamSchema, 'params'),
  TransitionController.remove
);

// CSV BULK INSERT
router.post('/bulk-csv', upload.single('file'), TransitionController.bulkInsert);

module.exports = router;
