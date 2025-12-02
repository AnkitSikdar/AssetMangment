const router = require('express').Router();
const { auth, adminOnly } = require('../../middlewares/auth');
const AdminDashboardController = require('../../controllers/AdminDashboardController');

router.use(auth, adminOnly);
router.get('/overview', AdminDashboardController.overview);

module.exports = router;
