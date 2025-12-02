const router = require('express').Router();
const { auth } = require('../../middlewares/auth');
const { validate } = require('../../middlewares/validate');
const NotificationController = require('../../controllers/NotificationController');

router.use(auth);

router.post('/', validate(NotificationController.createSchema), NotificationController.create);
router.get('/', NotificationController.list);
router.put('/:id/read', validate(NotificationController.idParamSchema), NotificationController.markRead);
router.put('/read-all', NotificationController.markAllRead);
router.delete('/:id', validate(NotificationController.idParamSchema), NotificationController.remove);

module.exports = router;
