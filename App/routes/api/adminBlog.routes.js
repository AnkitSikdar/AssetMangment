const router = require('express').Router();
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const { auth, adminOnly } = require('../../middlewares/auth');
const { validate } = require('../../middlewares/validate');
const AdminBlogController = require('../../controllers/AdminBlogController');

router.use(auth, adminOnly);
router.get('/', AdminBlogController.list);
router.post('/', upload.single('cover'), validate(AdminBlogController.schema), AdminBlogController.create);
router.put('/:id', upload.single('cover'), AdminBlogController.update);
router.delete('/:id', AdminBlogController.remove);

module.exports = router;
