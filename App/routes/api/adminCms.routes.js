const router = require('express').Router();
const AdminCmsController = require('../../controllers/AdminCmsController');
const { auth, adminOnly } = require('../../middlewares/auth');
const { validate } = require('../../middlewares/validate');

router.use(auth, adminOnly);

router.get('/', AdminCmsController.list);
router.post('/', validate(AdminCmsController.schema), AdminCmsController.create);
router.put('/:id', validate(AdminCmsController.schema), AdminCmsController.update);
router.delete('/:id', AdminCmsController.remove);

module.exports = router;
