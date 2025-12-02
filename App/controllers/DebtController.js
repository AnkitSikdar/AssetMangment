const C = require('../constants/httpCodes');
const Joi = require('joi');
const Debt = require('../models/Debt');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');
const { parseCsvStream } = require('../utils/csv');

class DebtController {
  // -------------- JOI SCHEMAS ----------------
  static createSchema = Joi.object({
    type: Joi.string().valid('credit-card', 'mortgage').required(),
    institution: Joi.string().required(),
    accountName: Joi.string().allow('', null),
    principalAmount: Joi.number().min(0).required(),
    outstandingAmount: Joi.number().min(0).required(),
    interestRate: Joi.number().min(0).max(100).required(),
    dueDate: Joi.date().required()
  });

  static idParamSchema = Joi.object({
    id: Joi.string().hex().length(24).required()
  });

  static updateSchema = Joi.object({
    type: Joi.string().valid('credit-card', 'mortgage'),
    institution: Joi.string(),
    accountName: Joi.string(),
    principalAmount: Joi.number().min(0),
    outstandingAmount: Joi.number().min(0),
    interestRate: Joi.number().min(0).max(100),
    dueDate: Joi.date()
  });

  // -------------- CONTROLLER METHODS ----------------

  // 1️⃣ Create Debt
  static async create(req, res, next) {
    try {
      let docUrl;
      if (req.file) {
        docUrl = await new Promise((resolve, reject) => {
          const upload = cloudinary.uploader.upload_stream(
            { folder: 'placerly/debts' },
            (err, result) => (err ? reject(err) : resolve(result.secure_url))
          );
          streamifier.createReadStream(req.file.buffer).pipe(upload);
        });
      }

      const debt = await Debt.create({
        user: req.user._id,
        ...req.body,
        docUrl
      });

      res.status(C.CREATED).json(debt);
    } catch (err) {
      next(err);
    }
  }

  // 2️⃣ List debts
  static async list(req, res, next) {
    try {
      const debts = await Debt.find({ user: req.user._id }).sort({ dueDate: 1 });
      res.status(C.OK).json(debts);
    } catch (err) {
      next(err);
    }
  }

  // 3️⃣ Update
  static async update(req, res, next) {
    try {
      const debt = await Debt.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: req.body },
        { new: true }
      );
      if (!debt) {
        const e = new Error('Debt not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      res.status(C.OK).json(debt);
    } catch (err) {
      next(err);
    }
  }

  // 4️⃣ Delete
  static async remove(req, res, next) {
    try {
      const debt = await Debt.findOneAndDelete({ _id: req.params.id, user: req.user._id });
      if (!debt) {
        const e = new Error('Debt not found');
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
            _id: '$type',
            totalOutstanding: { $sum: '$outstandingAmount' },
            totalPrincipal: { $sum: '$principalAmount' },
            count: { $sum: 1 }
          }
        },
        {
          $project: {
            type: '$_id',
            totalOutstanding: 1,
            totalPrincipal: 1,
            count: 1,
            _id: 0
          }
        }
      ];
      const summary = await Debt.aggregate(pipeline);
      res.status(C.OK).json(summary);
    } catch (err) {
      next(err);
    }
  }

  // 6️⃣ CSV bulk insert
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
        institution: r.institution,
        accountName: r.accountName,
        principalAmount: Number(r.principalAmount) || 0,
        outstandingAmount: Number(r.outstandingAmount) || 0,
        interestRate: Number(r.interestRate) || 0,
        dueDate: r.dueDate ? new Date(r.dueDate) : null
      }));

      const inserted = await Debt.insertMany(docs, { ordered: false });
      res.status(C.CREATED).json({ inserted: inserted.length });
    } catch (err) {
      next(err);
    }
  }

  // 7️⃣ Suggestions API
 // In App/controllers/DebtController.js
static async suggestions(req, res, next) {
  try {
    const query = req.query.query?.trim().toLowerCase() || "";
    const type = req.query.type?.toLowerCase() || null;
    const userId = req.user?._id;

    // Master static lists
    const creditCards = ['American Express', 'Barclays', 'HSBC'];
    const mortgages = [
      'Nationwide', 'Yorkshire Building Society', 'Skipton Building Society', 'Santander'
    ];

    let staticList = [];
    if (type === "credit-card") staticList = creditCards;
    else if (type === "mortgage") staticList = mortgages;
    else staticList = [...creditCards, ...mortgages];

    // Fetch distinct user institutions
    const matchQuery = { user: userId };
    if (type) matchQuery.type = type;
    const userInstitutions = await Debt.distinct("institution", matchQuery);

    // Merge + dedupe + filter
    let allSuggestions = [...new Set([...userInstitutions, ...staticList])];
    if (query) allSuggestions = allSuggestions.filter(n => n.toLowerCase().includes(query));

    res.status(200).json({ suggestions: allSuggestions.slice(0, 10) });
  } catch (err) {
    next(err);
  }
}


  // 8️⃣ Search user’s debts
  static async search(req, res, next) {
    try {
      const { query } = req.query;
      if (!query) return res.status(C.BAD_REQUEST).json({ error: 'query param required' });

      const regex = new RegExp(query, 'i');
      const debts = await Debt.find({
        user: req.user._id,
        $or: [{ institution: regex }, { accountName: regex }]
      }).sort({ dueDate: 1 });

      res.status(C.OK).json(debts);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = DebtController;
