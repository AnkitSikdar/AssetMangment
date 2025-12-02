const router = require('express').Router();

router.use('/auth', require('./api/auth.routes'));
router.use('/profile', require('./api/profile.routes'));
// router.use('/user', require('./user.routes'));
router.use('/assets', require('./api/asset.routes'));
router.use('/debts', require('./api/debt.routes'));
router.use('/insurances', require('./api/insurance.routes'));
router.use('/transition', require('./api/transition.routes'));
router.use('/utilities', require('./api/utility.routes'));
router.use('/subscriptions', require('./api/subscription.routes'));

router.use('/reminders', require('./api/reminder.routes'));
router.use('/notifications', require('./api/notification.routes'));

router.use('/dashboard', require('./api/dashboard.routes'));
router.use('/public', require('./api/public.routes'));

router.use('/admin/dashboard', require('./api/adminDashboard.routes'));
router.use('/admin/cms', require('./api/adminCms.routes'));
router.use('/admin/users', require('./api/adminUser.routes'));
router.use('/admin/faqs', require('./api/adminFaq.routes'));
router.use('/admin/blogs', require('./api/adminBlog.routes'));
router.use('/admin/subscriptions', require('./api/adminSubscription.routes'));
router.use('/admin/support', require('./api/adminSupport.routes'));

//front end
// in App/routes/frontend/index or wherever you register frontend routes
// router.use('/', require('./auth.routes'));
// router.use('/', require('./dashboard.routes'));

module.exports = router;
