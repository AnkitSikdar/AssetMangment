const C = require('../constants/httpCodes');
const Joi = require('joi');
const Asset = require('../models/Asset');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');
const { parseCsvStream } = require('../utils/csv');

class AssetController {
  // ---------------- JOI SCHEMAS ----------------
  static createSchema = Joi.object({
    type: Joi.string().valid('cash', 'stock').required(),
    name: Joi.string().required(),
    institution: Joi.string().required(),
    balance: Joi.number().min(0).required()
  });

  static idParamSchema = Joi.object({
    id: Joi.string().hex().length(24).required()
  });

  static updateSchema = Joi.object({
    type: Joi.string().valid('cash', 'stock'),
    name: Joi.string(),
    institution: Joi.string(),
    balance: Joi.number().min(0)
  });

  // ---------------- CONTROLLER METHODS ----------------

  // 1️⃣ Create Asset (with optional doc upload)
  static async create(req, res, next) {
    try {
      let docUrl;
      if (req.file) {
        docUrl = await new Promise((resolve, reject) => {
          const upload = cloudinary.uploader.upload_stream(
            { folder: 'placerly/assets' },
            (err, result) => (err ? reject(err) : resolve(result.secure_url))
          );
          streamifier.createReadStream(req.file.buffer).pipe(upload);
        });
      }

      const asset = await Asset.create({
        user: req.user._id,
        ...req.body,
        docUrl
      });

      res.status(C.CREATED).json(asset);
    } catch (err) {
      next(err);
    }
  }

  // 2️⃣ Get all user assets
  static async list(req, res, next) {
    try {
      const assets = await Asset.find({ user: req.user._id }).sort({ createdAt: -1 });
      res.status(C.OK).json(assets);
    } catch (err) {
      next(err);
    }
  }

  // 3️⃣ Update asset
  static async update(req, res, next) {
    try {
      const asset = await Asset.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: req.body },
        { new: true }
      );
      if (!asset) {
        const e = new Error('Asset not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      res.status(C.OK).json(asset);
    } catch (err) {
      next(err);
    }
  }

  // 4️⃣ Delete asset
  static async remove(req, res, next) {
    try {
      const asset = await Asset.findOneAndDelete({ _id: req.params.id, user: req.user._id });
      if (!asset) {
        const e = new Error('Asset not found');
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
            totalBalance: { $sum: '$balance' },
            count: { $sum: 1 }
          }
        },
        { $project: { type: '$_id', totalBalance: 1, count: 1, _id: 0 } }
      ];
      const summary = await Asset.aggregate(pipeline);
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
        name: r.name,
        institution: r.institution,
        balance: Number(r.balance) || 0
      }));

      const inserted = await Asset.insertMany(docs, { ordered: false });
      res.status(C.CREATED).json({ inserted: inserted.length });
    } catch (err) {
      next(err);
    }
  }

// ✅ Replace both methods in AssetController

// ---- SUGGESTIONS ----
static async suggestions(req, res, next) {
  try {
    const query = req.query.query?.trim().toLowerCase() || "";
    const userId = req.user?._id;

    // 1️⃣ Static data — full list of cash + stock accounts
    const staticList = [
      // Cash
      'Barclays', 'Lloyds', 'Marcus', 'Natwest', 'HSBC', 'Monzo', 'Starling', 'Revoult',
      // Stock
      'Vanguard', 'Moneyfarm', 'AJ Bell', 'Freetrade', 'Nutmeg', 'Wealthify',
      'Hargreaves Lansdown', 'Interactive Investor'
    ];

    // 2️⃣ Fetch distinct institutions the user already has
    let userInstitutions = [];
    if (userId) {
      userInstitutions = await Asset.distinct("institution", { user: userId });
    }

    // 3️⃣ Combine + remove duplicates
    let allSuggestions = [...new Set([...userInstitutions, ...staticList])];

    // 4️⃣ Filter by query if present
    if (query) {
      allSuggestions = allSuggestions.filter(name =>
        name.toLowerCase().includes(query)
      );
    }

    const result = allSuggestions.slice(0, 10);
    res.status(200).json({ suggestions: result });
  } catch (err) {
    next(err);
  }
}

// ---- SEARCH ----
static async search(req, res, next) {
  try {
    const query = req.query.query?.trim() || "";
    const userId = req.user?._id;

    if (!query) {
      return res.status(400).json({ error: "query parameter required" });
    }
    const regex = new RegExp(query, "i");
    const assets = await Asset.find({
      user: userId,
      $or: [{ name: regex }, { institution: regex }]
    }).sort({ createdAt: -1 });

    res.status(200).json(assets);
  } catch (err) {
    next(err);
  }
}

}

module.exports = AssetController;
