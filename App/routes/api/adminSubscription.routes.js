const router = require('express').Router();
const { auth, adminOnly } = require('../../middlewares/auth');
const { validate } = require('../../middlewares/validate');
const AdminSubscriptionController = require('../../controllers/AdminSubscriptionController');

router.use(auth, adminOnly);
router.get('/', AdminSubscriptionController.list);
router.post('/', validate(AdminSubscriptionController.schema), AdminSubscriptionController.create);
router.put('/:id', validate(AdminSubscriptionController.schema), AdminSubscriptionController.update);
router.delete('/:id', AdminSubscriptionController.remove);

module.exports = router;
