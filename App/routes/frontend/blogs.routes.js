const router = require('express').Router();
const Blog = require('../../models/Blog');

router.get('/blogs', async (req, res, next) => {
  try {
    const blogs = await Blog.find({ published: true }).sort({ createdAt: -1 });
    res.render('frontend/blogs', { title: 'Blogs - Placerly', blogs, user: req.user || null });
  } catch (err) { next(err); }
});

router.get('/blogs/:slug', async (req, res, next) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, published: true });
    if (!blog) return res.status(404).render('frontend/404', { title: 'Blog Not Found' });
    res.render('frontend/blog-details', { title: blog.title, blog, user: req.user || null });
  } catch (err) { next(err); }
});

module.exports = router;
