const router = require('express').Router();

// ✅ Home Page
router.get('/', (req, res) => res.render('frontend/home', { title: 'Welcome to Placerly' }));

// ✅ CMS Pages (Privacy, Terms, Data)
router.get('/cms/:slug', (req, res) => {
  res.render('frontend/cms', { title: 'CMS Page - Placerly', slug: req.params.slug });
});

module.exports = router;
