const C = require('../constants/httpCodes');
const CMS = require('../models/CMSPage');
const Joi = require('joi');

class AdminCmsController {
  static schema = Joi.object({
    title: Joi.string().required(),
    slug: Joi.string().required(),
    content: Joi.string().required(),
    isActive: Joi.boolean()
  });

  // ✅ List all CMS pages (Admin)
  static async list(req, res, next) {
    try {
      const pages = await CMS.find().sort({ createdAt: -1 });
      res.status(C.OK).json(pages);
    } catch (err) {
      next(err);
    }
  }

  // ✅ Create a new CMS page
  static async create(req, res, next) {
    try {
      const data = await AdminCmsController.schema.validateAsync(req.body);
      const cms = await CMS.create(data);
      res.status(C.CREATED).json(cms);
    } catch (err) {
      next(err);
    }
  }

  // ✅ Update existing CMS page
  static async update(req, res, next) {
    try {
      const data = await AdminCmsController.schema.validateAsync(req.body);
      const cms = await CMS.findByIdAndUpdate(req.params.id, data, { new: true });
      res.status(C.OK).json(cms);
    } catch (err) {
      next(err);
    }
  }

  // ✅ Delete CMS page
  static async remove(req, res, next) {
    try {
      await CMS.findByIdAndDelete(req.params.id);
      res.status(C.NO_CONTENT).send();
    } catch (err) {
      next(err);
    }
  }

  // ✅ Render CMS page on frontend (fixes your error)
  static async renderPage(req, res, next) {
    try {
      const slug = req.params.slug;
      const page = await CMS.findOne({ slug, isActive: true });

      if (!page) {
        return res.status(404).render('frontend/404', { title: 'Page Not Found' });
      }

      // Render your frontend CMS EJS page (the one you pasted above)
      res.render('frontend/cms', { title: page.title, cms: page });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = AdminCmsController;
