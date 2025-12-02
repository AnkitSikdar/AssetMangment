const router = require('express').Router();
const { auth, adminOnly } = require('../../middlewares/auth');
const AdminSupportController = require('../../controllers/AdminSupportController');

router.use(auth, adminOnly);

router.get('/', AdminSupportController.list);
router.get('/:id', AdminSupportController.get);
router.put('/:id/assign', AdminSupportController.assign);
router.post('/:id/reply', AdminSupportController.reply);
router.delete('/:id', AdminSupportController.remove);

module.exports = router;
