const router = require('express').Router();
const Subscription = require('../../models/SubscriptionPlan');
const { auth } = require('../../middlewares/auth');
// Show all active subscriptions
router.get('/subscription', auth,async (req, res) => {
  try {

    const plans = await Subscription.find({ isActive: true }).sort({ price: 1 });

    res.render('frontend/subscription', {
      title: 'Subscription Plans - Placerly',
        user: req.user, 
      plans
    });

  } catch (err) {
    console.error('❌ Error loading subscriptions:', err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
