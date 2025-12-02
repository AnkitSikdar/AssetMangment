const C = require('../constants/httpCodes');
const FAQ = require('../models/FAQ');         // ensure model exists
const Blog = require('../models/Blog');       // ensure model exists
const CMSPage = require('../models/CMSPage'); // ensure model exists
const Ticket = require('../models/Ticket');   // support tickets

class PublicController {
  // Landing: return small payload for home page: banner, top blogs, top faqs, how it works summary
  static async landing(req, res, next) {
    try {
      // fetch top 3 blogs and top 4 faqs
      const blogs = await Blog.find({ published: true }).sort({ createdAt: -1 }).limit(3).select('title coverImage excerpt slug createdAt');
      const faqs  = await FAQ.find({}).sort({ createdAt: -1 }).limit(4).select('question answer');

      // simple static banner / howItWorks content can be managed in CMS pages too
      const banner = await CMSPage.findOne({ slug: 'home-banner' }).lean().exec();

      res.status(C.OK).json({ banner, blogs, faqs });
    } catch (err) { next(err); }
  }

  // About page — managed via CMS
  static async about(req, res, next) {
    try {
      const aboutPage = await CMSPage.findOne({ slug: 'about' }).lean().exec();
      return res.status(C.OK).json(aboutPage);
    } catch (err) { next(err); }
  }

  // CMS page by slug (privacy/terms/data or any page)
  static async cms(req, res, next) {
    try {
      const slug = req.params.slug;
      const page = await CMSPage.findOne({ slug }).lean().exec();
      if(!page) { const e = new Error('Page not found'); e.statusCode = C.NOT_FOUND; throw e; }
      res.status(C.OK).json(page);
    } catch (err) { next(err); }
  }

  // FAQ list
  static async faqs(req, res, next) {
    try {
      const faqs = await FAQ.find({}).sort({ createdAt: -1 });
      res.status(C.OK).json(faqs);
    } catch (err) { next(err); }
  }

  // Blogs list
  static async blogs(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const perPage = 10;
      const blogs = await Blog.find({ published: true })
                            .sort({ createdAt: -1 })
                            .skip((page-1)*perPage)
                            .limit(perPage)
                            .select('title coverImage excerpt slug createdAt');
      res.status(C.OK).json({ page, perPage, blogs });
    } catch (err) { next(err); }
  }

  // Blog details
  static async blogDetail(req, res, next) {
    try {
      const slug = req.params.slug;
      const blog = await Blog.findOne({ slug, published: true });
      if(!blog){ const e = new Error('Blog not found'); e.statusCode = C.NOT_FOUND; throw e; }
      res.status(C.OK).json(blog);
    } catch (err) { next(err); }
  }

  // Support: create ticket (public)
  static async createTicket(req, res, next) {
    try {
      const { name, email, contactNumber, message } = req.body;
      const ticket = await Ticket.create({ name, email, contactNumber, message, status: 'open' });
      res.status(C.CREATED).json({ id: ticket._id, message: 'Ticket created' });
    } catch (err) { next(err); }
  }
}

module.exports = PublicController;
