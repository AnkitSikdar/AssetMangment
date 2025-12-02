const router = require('express').Router();
const CMS = require('../../models/CMSPage');

// ✅ Display any CMS page
router.get('/:slug', async (req, res, next) => {
  try {
    const cms = await CMS.findOne({ slug: req.params.slug, isActive: true });
    if (!cms) {
      return res.status(404).render('frontend/cms', {
        title: 'Page Not Found - Placerly',
        cms: { title: 'Not Found', content: '<p>The requested page was not found.</p>' }
      });
    }
    res.render('frontend/cms', {
      title: `${cms.title} - Placerly`,
      cms
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
