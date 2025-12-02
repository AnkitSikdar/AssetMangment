const C = require('../constants/httpCodes');
const Joi = require('joi');
const Transition = require('../models/Transition');
const { parseCsvStream } = require('../utils/csv');
const streamifier = require('streamifier');

class TransitionController {
  // -------------------- JOI SCHEMAS --------------------
  static createSchema = Joi.object({
    role: Joi.string().valid('executor', 'beneficiary').required(),
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    contactNumber: Joi.string().required(),
  });

  static idParamSchema = Joi.object({
    id: Joi.string().hex().length(24).required()
  });

  static updateSchema = Joi.object({
   role: Joi.string().valid('executor', 'beneficiary'),
    name: Joi.string(),
    email: Joi.string().email(),
    contactNumber: Joi.string(),
    accessRequested: Joi.boolean(),
    accessApproved: Joi.boolean()
  });

  // -------------------- CONTROLLER METHODS --------------------

  // 1️⃣ Create Executor or Beneficiary
  static async create(req, res, next) {
    try {
      const nominee = await Transition.create({
        user: req.user._id,
        ...req.body
      });
      res.status(C.CREATED).json(nominee);
    } catch (err) {
      next(err);
    }
  }

  // 2️⃣ List All (grouped by role)
  static async list(req, res, next) {
    try {
      const nominees = await Transition.find({ user: req.user._id }).sort({ createdAt: -1 });
      const executors = nominees.filter(n => n.role === 'executor');
      const beneficiaries = nominees.filter(n => n.role === 'beneficiary');
      res.status(C.OK).json({ executors, beneficiaries });
    } catch (err) {
      next(err);
    }
  }

  // 3️⃣ Update nominee info
  static async update(req, res, next) {
    try {
      const nominee = await Transition.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: req.body },
        { new: true }
      );
      if (!nominee) {
        const e = new Error('Record not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      res.status(C.OK).json(nominee);
    } catch (err) {
      next(err);
    }
  }

  // 4️⃣ Delete nominee
  static async remove(req, res, next) {
    try {
      const nominee = await Transition.findOneAndDelete({ _id: req.params.id, user: req.user._id });
      if (!nominee) {
        const e = new Error('Record not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      res.status(C.NO_CONTENT).send();
    } catch (err) {
      next(err);
    }
  }

  // 5️⃣ Summary (for dashboard)
  static async summary(req, res, next) {
    try {
      const pipeline = [
        { $match: { user: req.user._id } },
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 },
            accessRequests: { $sum: { $cond: [{ $eq: ['$accessRequested', true] }, 1, 0] } },
            approved: { $sum: { $cond: [{ $eq: ['$accessApproved', true] }, 1, 0] } }
          }
        },
        { $project: { role: '$_id', count: 1, accessRequests: 1, approved: 1, _id: 0 } }
      ];

      const summary = await Transition.aggregate(pipeline);
      res.status(C.OK).json(summary);
    } catch (err) {
      next(err);
    }
  }

  // 6️⃣ Bulk Insert via CSV
  static async bulkInsert(req, res, next) {
    try {
      if (!req.file) {
        const e = new Error('CSV file is required');
        e.statusCode = C.BAD_REQUEST;
        throw e;
      }

      const rows = await parseCsvStream(streamifier.createReadStream(req.file.buffer));
      const docs = rows.map(r => ({
        user: req.user._id,
        role: r.role,
        name: r.name,
        email: r.email,
        contactNumber: r.contactNumber,
        accessRequested: r.accessRequested === 'true',
        accessApproved: r.accessApproved === 'true'
      }));

      const inserted = await Transition.insertMany(docs, { ordered: false });
      res.status(C.CREATED).json({ inserted: inserted.length });
    } catch (err) {
      next(err);
    }
  }

  // 7️⃣ Search nominees
  static async search(req, res, next) {
    try {
      const { query } = req.query;
      if (!query) return res.status(C.BAD_REQUEST).json({ error: 'query param required' });

      const regex = new RegExp(query, 'i');
      const nominees = await Transition.find({
        user: req.user._id,
        $or: [{ name: regex }, { email: regex }, { contactNumber: regex }]
      }).sort({ createdAt: -1 });

      res.status(C.OK).json(nominees);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = TransitionController;
