const C = require('../constants/httpCodes');
const Joi = require('joi');
const Utility = require('../models/Utility');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');
const { parseCsvStream } = require('../utils/csv');

class UtilityController {
  // -------------------- JOI SCHEMAS --------------------
  static createSchema = Joi.object({
    type: Joi.string().valid('energy', 'water').required(),
    provider: Joi.string().required(),
    accountName: Joi.string().allow('', null),
    accountNumber: Joi.string().allow('', null),
    billAmount: Joi.number().min(0).required(),
    dueDate: Joi.date().required(),
    status: Joi.string().valid('paid', 'unpaid').default('unpaid')
  });

  static idParamSchema = Joi.object({
    id: Joi.string().hex().length(24).required()
  });

  static updateSchema = Joi.object({
    type: Joi.string().valid('energy', 'water'),
    provider: Joi.string(),
    accountName: Joi.string(),
    accountNumber: Joi.string(),
    billAmount: Joi.number().min(0),
    dueDate: Joi.date(),
    status: Joi.string().valid('paid', 'unpaid')
  });

  // -------------------- CONTROLLER METHODS --------------------

  // 1️⃣ Create Utility
  static async create(req, res, next) {
    try {
      let docUrl;
      if (req.file) {
        docUrl = await new Promise((resolve, reject) => {
          const upload = cloudinary.uploader.upload_stream(
            { folder: 'placerly/utilities' },
            (err, result) => (err ? reject(err) : resolve(result.secure_url))
          );
          streamifier.createReadStream(req.file.buffer).pipe(upload);
        });
      }

      const utility = await Utility.create({
        user: req.user._id,
        ...req.body,
        docUrl
      });

      res.status(C.CREATED).json(utility);
    } catch (err) {
      next(err);
    }
  }

  // 2️⃣ List all utilities for user
  static async list(req, res, next) {
    try {
      const utilities = await Utility.find({ user: req.user._id }).sort({ dueDate: 1 });
      res.status(C.OK).json(utilities);
    } catch (err) {
      next(err);
    }
  }

  // 3️⃣ Update
  static async update(req, res, next) {
    try {
      const utility = await Utility.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: req.body },
        { new: true }
      );
      if (!utility) {
        const e = new Error('Utility not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      res.status(C.OK).json(utility);
    } catch (err) {
      next(err);
    }
  }

  // 4️⃣ Delete
  static async remove(req, res, next) {
    try {
      const utility = await Utility.findOneAndDelete({ _id: req.params.id, user: req.user._id });
      if (!utility) {
        const e = new Error('Utility not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      res.status(C.NO_CONTENT).send();
    } catch (err) {
      next(err);
    }
  }

  // 5️⃣ Summary (for user dashboard)
  static async summary(req, res, next) {
    try {
      const pipeline = [
        { $match: { user: req.user._id } },
        {
          $group: {
            _id: '$type',
            totalBill: { $sum: '$billAmount' },
            count: { $sum: 1 },
            paidCount: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
            unpaidCount: { $sum: { $cond: [{ $eq: ['$status', 'unpaid'] }, 1, 0] } }
          }
        },
        {
          $project: {
            type: '$_id',
            totalBill: 1,
            count: 1,
            paidCount: 1,
            unpaidCount: 1,
            _id: 0
          }
        }
      ];
      const summary = await Utility.aggregate(pipeline);
      res.status(C.OK).json(summary);
    } catch (err) {
      next(err);
    }
  }

  // 6️⃣ CSV Bulk Insert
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
        type: r.type,
        provider: r.provider,
        accountName: r.accountName,
        accountNumber: r.accountNumber,
        billAmount: Number(r.billAmount) || 0,
        dueDate: r.dueDate ? new Date(r.dueDate) : null,
        status: r.status || 'unpaid'
      }));

      const inserted = await Utility.insertMany(docs, { ordered: false });
      res.status(C.CREATED).json({ inserted: inserted.length });
    } catch (err) {
      next(err);
    }
  }

  // 7️⃣ Suggestions
  static async suggestions(req, res, next) {
    try {
      const { type } = req.query;

      const energyProviders = [
        'British Gas', 'Centrica', 'EDF Energy', 'National Grid',
        'Octopus Energy', 'Scottish Power', 'Shell', 'SSE'
      ];

      const waterProviders = [
        'Affinity Water', 'Scottish Water', 'Severn Trent Water', 'South West Water',
        'South East Water', 'Southern Water', 'Thames Water', 'Yorkshire Water'
      ];

      let suggestions = [];
      if (type === 'energy') suggestions = energyProviders;
      else if (type === 'water') suggestions = waterProviders;
      else suggestions = [...energyProviders, ...waterProviders];

      res.status(C.OK).json({ suggestions });
    } catch (err) {
      next(err);
    }
  }

  // 8️⃣ Search utilities
  static async search(req, res, next) {
    try {
      const { query } = req.query;
      if (!query) return res.status(C.BAD_REQUEST).json({ error: 'query param required' });

      const regex = new RegExp(query, 'i');
      const utilities = await Utility.find({
        user: req.user._id,
        $or: [{ provider: regex }, { accountName: regex }, { accountNumber: regex }]
      }).sort({ dueDate: 1 });

      res.status(C.OK).json(utilities);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = UtilityController;
