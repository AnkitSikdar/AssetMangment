const C = require('../constants/httpCodes');
const Blog = require('../models/Blog');
const Joi = require('joi');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');

class AdminBlogAjaxController {
  static schema = Joi.object({
    title: Joi.string().required(),
    slug: Joi.string().required(),
    excerpt: Joi.string().allow('', null),
    content: Joi.string().required(),
    published: Joi.boolean().default(false)
  });

  // ===== LIST =====
  static async list(req, res, next) {
    try {
      const blogs = await Blog.find()
        .populate('author', 'firstName lastName')
        .sort({ createdAt: -1 });
      res.status(C.OK).json(blogs);
    } catch (err) {
      next(err);
    }
  }

  // ===== CREATE =====
  static async create(req, res, next) {
    try {
      let coverImage = null;

      if (req.file) {
        coverImage = await new Promise((resolve, reject) => {
          const upload = cloudinary.uploader.upload_stream(
            { folder: 'placerly/blogs' },
            (err, result) => (err ? reject(err) : resolve(result.secure_url))
          );
          streamifier.createReadStream(req.file.buffer).pipe(upload);
        });
      }

      const blog = await Blog.create({
        ...req.body,
        author: req.user._id,
        coverImage,
      });

      res.status(C.CREATED).json({ message: 'Blog created', blog });
    } catch (err) {
      console.error('❌ Blog create error:', err);
      next(err);
    }
  }

  // ===== UPDATE =====
  static async update(req, res, next) {
    try {
      const id = req.params.id;
      const updateData = { ...req.body };

      if (req.file) {
        const coverImage = await new Promise((resolve, reject) => {
          const upload = cloudinary.uploader.upload_stream(
            { folder: 'placerly/blogs' },
            (err, result) => (err ? reject(err) : resolve(result.secure_url))
          );
          streamifier.createReadStream(req.file.buffer).pipe(upload);
        });
        updateData.coverImage = coverImage;
      }

      const blog = await Blog.findByIdAndUpdate(id, updateData, { new: true });
      res.status(C.OK).json({ message: 'Blog updated', blog });
    } catch (err) {
      console.error('❌ Blog update error:', err);
      next(err);
    }
  }

  // ===== DELETE =====
  static async remove(req, res, next) {
    try {
      await Blog.findByIdAndDelete(req.params.id);
      res.status(C.OK).json({ message: 'Blog deleted' });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = AdminBlogAjaxController;
