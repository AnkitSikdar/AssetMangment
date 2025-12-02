const router = require('express').Router();
const { auth } = require('../../middlewares/auth');
const { validate } = require('../../middlewares/validate');
const ReminderController = require('../../controllers/ReminderController');

router.use(auth);

router.post('/', validate(ReminderController.createSchema), ReminderController.create);
router.get('/', ReminderController.list);
router.get('/:id', validate(ReminderController.idParamSchema), ReminderController.get);
router.put('/:id', validate(ReminderController.idParamSchema), validate(ReminderController.updateSchema), ReminderController.update);
router.delete('/:id', validate(ReminderController.idParamSchema), ReminderController.remove);
router.put('/:id/mark-sent', validate(ReminderController.idParamSchema), ReminderController.markSent);

module.exports = router;
