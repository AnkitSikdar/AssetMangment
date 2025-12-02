const router = require('express').Router();
const { auth, adminOnly } = require('../../middlewares/auth');
const { validate } = require('../../middlewares/validate');
const AdminFaqController = require('../../controllers/AdminFaqController');

router.use(auth, adminOnly);
router.get('/', AdminFaqController.list);
router.post('/', validate(AdminFaqController.schema), AdminFaqController.create);
router.put('/:id', validate(AdminFaqController.schema), AdminFaqController.update);
router.delete('/:id', AdminFaqController.remove);

module.exports = router;
