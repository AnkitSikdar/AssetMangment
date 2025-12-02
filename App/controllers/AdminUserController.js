const C = require('../constants/httpCodes');
const User = require('../models/User');

class AdminUserController {
  static async list(req, res, next) {
    try {
      // Only non-admin users
      const users = await User.find({ role: { $ne: 'admin' } })
        .select('-password -otpHash -otpExpiresAt')
        .sort({ createdAt: -1 });
      res.status(C.OK).json(users);
    } catch (err) { next(err); }
  }

  static async get(req, res, next) {
    try {
      const user = await User.findById(req.params.id).select('-password -otpHash -otpExpiresAt');
      if (!user) {
        const e = new Error('User not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      if (user.role === 'admin') {
        const e = new Error('Access denied — cannot modify admin accounts');
        e.statusCode = C.FORBIDDEN;
        throw e;
      }
      res.status(C.OK).json(user);
    } catch (err) { next(err); }
  }

  static async update(req, res, next) {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        const e = new Error('User not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      if (user.role === 'admin') {
        const e = new Error('Cannot edit admin accounts');
        e.statusCode = C.FORBIDDEN;
        throw e;
      }

      const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.status(C.OK).json(updated);
    } catch (err) { next(err); }
  }

  static async block(req, res, next) {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        const e = new Error('User not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      if (user.role === 'admin') {
        const e = new Error('⚠️ Cannot block admin accounts');
        e.statusCode = C.FORBIDDEN;
        throw e;
      }

      user.isBlocked = true;
      await user.save();
      res.status(C.OK).json(user);
    } catch (err) { next(err); }
  }

  static async unblock(req, res, next) {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        const e = new Error('User not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      if (user.role === 'admin') {
        const e = new Error('⚠️ Cannot unblock admin accounts manually');
        e.statusCode = C.FORBIDDEN;
        throw e;
      }

      user.isBlocked = false;
      await user.save();
      res.status(C.OK).json(user);
    } catch (err) { next(err); }
  }

  static async remove(req, res, next) {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        const e = new Error('User not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      if (user.role === 'admin') {
        const e = new Error('Cannot delete admin accounts');
        e.statusCode = C.FORBIDDEN;
        throw e;
      }

      await user.deleteOne();
      res.status(C.NO_CONTENT).send();
    } catch (err) { next(err); }
  }
static async getHistory(req, res, next) {
  try {
    const userId = req.params.id;
    console.log("🧩 Fetching history for user:", userId);

    // Test log to confirm all models exist
    const modelPaths = [
      "../models/Asset",
      "../models/Debt",
      "../models/Insurance",
      "../models/Utility",
      "../models/Transition",
    ];

    for (const path of modelPaths) {
      try {
        require(path);
        console.log("✅ Model loaded:", path);
      } catch (err) {
        console.error("❌ Missing or invalid model:", path, err.message);
      }
    }

    const [
      assets,
      debts,
      insurances,
      utilities,
      transitions
    ] = await Promise.all([
      require("../models/Asset").find({ user: userId }),
      require("../models/Debt").find({ user: userId }),
      require("../models/Insurance").find({ user: userId }),
      require("../models/Utility").find({ user: userId }),
      require("../models/Transition").find({ user: userId }),
    ]);

    console.log("✅ Query results:", {
      assets: assets.length,
      debts: debts.length,
      insurances: insurances.length,
      utilities: utilities.length,
      transitions: transitions.length,
    });

    res.status(200).json({ assets, debts, insurances, utilities, transitions });
  } catch (err) {
    console.error("❌ Error in getHistory:", err.message);
    res.status(500).json({ error: err.message });
  }
}


}

module.exports = AdminUserController;
