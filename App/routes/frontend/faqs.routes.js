const router = require('express').Router();
const FAQ = require('../../models/FAQ');

router.get('/faqs', async (req, res, next) => {
  try {
    const faqs = await FAQ.find().sort({ createdAt: -1 });
    res.render('frontend/faqs', { title: 'FAQs - Placerly', faqs, user: req.user || null });
  } catch (err) { next(err); }
});

module.exports = router;
