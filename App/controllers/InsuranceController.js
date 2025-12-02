const C = require('../constants/httpCodes');
const Joi = require('joi');
const Insurance = require('../models/Insurance');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');
const { parseCsvStream } = require('../utils/csv');

class InsuranceController {
  // -------------- JOI SCHEMAS ----------------
  static createSchema = Joi.object({
    type: Joi.string().valid('life', 'home').required(),
    company: Joi.string().required(),
    policyNumber: Joi.string().allow('', null),
    coverageAmount: Joi.number().min(0).required(),
    premiumAmount: Joi.number().min(0).required(),
    renewalDate: Joi.date().required()
  });

  static idParamSchema = Joi.object({
    id: Joi.string().hex().length(24).required()
  });

  static updateSchema = Joi.object({
    type: Joi.string().valid('life', 'home'),
    company: Joi.string(),
    policyNumber: Joi.string(),
    coverageAmount: Joi.number().min(0),
    premiumAmount: Joi.number().min(0),
    renewalDate: Joi.date()
  });

  // -------------- CONTROLLER METHODS ----------------

  // 1️⃣ Create insurance
  static async create(req, res, next) {
    try {
      let docUrl;
      if (req.file) {
        docUrl = await new Promise((resolve, reject) => {
          const upload = cloudinary.uploader.upload_stream(
            { folder: 'placerly/insurances' },
            (err, result) => (err ? reject(err) : resolve(result.secure_url))
          );
          streamifier.createReadStream(req.file.buffer).pipe(upload);
        });
      }

      const insurance = await Insurance.create({
        user: req.user._id,
        ...req.body,
        docUrl
      });

      res.status(C.CREATED).json(insurance);
    } catch (err) {
      next(err);
    }
  }

  // 2️⃣ List all insurances
  static async list(req, res, next) {
    try {
      const insurances = await Insurance.find({ user: req.user._id }).sort({ renewalDate: 1 });
      res.status(C.OK).json(insurances);
    } catch (err) {
      next(err);
    }
  }

  // 3️⃣ Update insurance
  static async update(req, res, next) {
    try {
      const insurance = await Insurance.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: req.body },
        { new: true }
      );
      if (!insurance) {
        const e = new Error('Insurance not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      res.status(C.OK).json(insurance);
    } catch (err) {
      next(err);
    }
  }

  // 4️⃣ Delete insurance
  static async remove(req, res, next) {
    try {
      const insurance = await Insurance.findOneAndDelete({ _id: req.params.id, user: req.user._id });
      if (!insurance) {
        const e = new Error('Insurance not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      res.status(C.NO_CONTENT).send();
    } catch (err) {
      next(err);
    }
  }

  // 5️⃣ Summary aggregation (for dashboard)
  static async summary(req, res, next) {
    try {
      const pipeline = [
        { $match: { user: req.user._id } },
        {
          $group: {
            _id: '$type',
            totalCoverage: { $sum: '$coverageAmount' },
            totalPremium: { $sum: '$premiumAmount' },
            count: { $sum: 1 }
          }
        },
        {
          $project: {
            type: '$_id',
            totalCoverage: 1,
            totalPremium: 1,
            count: 1,
            _id: 0
          }
        }
      ];
      const summary = await Insurance.aggregate(pipeline);
      res.status(C.OK).json(summary);
    } catch (err) {
      next(err);
    }
  }

  // 6️⃣ CSV bulk insert
 static async bulkInsert(req, res, next) {
  try {
    if (!req.file) {
      const e = new Error("CSV file is required");
      e.statusCode = C.BAD_REQUEST;
      throw e;
    }

    const rows = await parseCsvStream(
      streamifier.createReadStream(req.file.buffer)
    );

    // Normalize header names
    const normalize = (key) =>
      key.trim().toLowerCase().replace(/[\s\-_]/g, "");

    const docs = rows.map((r) => {
      const mapped = {};
      for (const key in r) {
        mapped[normalize(key)] = r[key];
      }

      return {
        user: req.user._id,
        type: mapped.type,
        company: mapped.company,
        policyNumber: mapped.policynumber,
        coverageAmount: Number(mapped.coverageamount) || 0,
        premiumAmount: Number(mapped.premiumamount) || 0,
        renewalDate: mapped.renewaldate ? new Date(mapped.renewaldate) : null,
      };
    });

    const inserted = await Insurance.insertMany(docs, { ordered: false });

    res.status(C.CREATED).json({ inserted: inserted.length });
  } catch (err) {
    next(err);
  }
}

  // 7️⃣ Suggestions API
  static async suggestions(req, res, next) {
    try {
      const { type } = req.query;

      const lifeInsuranceCompanies = [
        'Aviva', 'Royal London', 'Legal & General', 'Scottish Widows',
        'Liverpool Victoria', 'Zurich', 'Vitality'
      ];

      const homeInsuranceCompanies = [
        'Admiral', 'Direct Line', 'Halifax', 'Hastings Direct',
        'Liverpool Victoria', 'Swinton Insurance'
      ];

      let suggestions = [];
      if (type === 'life') suggestions = lifeInsuranceCompanies;
      else if (type === 'home') suggestions = homeInsuranceCompanies;
      else suggestions = [...lifeInsuranceCompanies, ...homeInsuranceCompanies];

      res.status(C.OK).json({ suggestions });
    } catch (err) {
      next(err);
    }
  }

  // 8️⃣ Search insurances
  static async search(req, res, next) {
    try {
      const { query } = req.query;
      if (!query) return res.status(C.BAD_REQUEST).json({ error: 'query param required' });

      const regex = new RegExp(query, 'i');
      const insurances = await Insurance.find({
        user: req.user._id,
        $or: [{ company: regex }, { policyNumber: regex }]
      }).sort({ renewalDate: 1 });

      res.status(C.OK).json(insurances);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = InsuranceController;
