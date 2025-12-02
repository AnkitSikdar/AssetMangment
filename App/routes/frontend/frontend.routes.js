const router = require('express').Router();
const Blog = require('../../models/Blog');
const FAQ = require('../../models/FAQ');

// 🏠 Landing Page (Dynamic)
router.get('/', async (req, res, next) => {
  try {
    const blogs = await Blog.find({ published: true }).sort({ createdAt: -1 }).limit(3);
    const faqs = await FAQ.find().sort({ createdAt: -1 }).limit(3);

    res.render('frontend/landing', {
      title: 'Placerly - Simplify Your Finances',
      user: req.user || null,
      blogs,
      faqs
    });
  } catch (err) { next(err); }
});

// 📖 About Us
router.get('/about', (req, res) => {
  res.render('frontend/about', { title: 'About Us - Placerly', user: req.user || null });
});

// 💬 Support Page
router.get('/support', (req, res) => {
  res.render('frontend/support', { title: 'Support - Placerly', user: req.user || null });
});

// ⚖️ Legal / Terms / Privacy
router.get('/legal', (req, res) => {
  res.render('frontend/legal', { title: 'Legal - Placerly', user: req.user || null });
});

module.exports = router;
