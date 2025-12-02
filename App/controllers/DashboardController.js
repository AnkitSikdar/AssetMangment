const C = require('../constants/httpCodes');
const Asset = require('../models/Asset');
const Debt = require('../models/Debt');
const Insurance = require('../models/Insurance');
const Utility = require('../models/Utility');
const Transition = require('../models/Transition');

class DashboardController {
  /**
   * GET /api/dashboard/user
   * Returns summary counts, totals and some recent items for user dashboard.
   */
  static async userDashboard(req, res, next) {
    try {
      const userId = req.user._id;

      // Assets summary
      const assetsAgg = await Asset.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$type', totalBalance: { $sum: '$balance' }, count: { $sum: 1 } } },
        { $project: { type: '$_id', totalBalance: 1, count: 1, _id: 0 } }
      ]);

      // Debts summary
      const debtsAgg = await Debt.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$type', totalOutstanding: { $sum: '$outstandingAmount' }, totalPrincipal: { $sum: '$principalAmount' }, count: { $sum: 1 } } },
        { $project: { type: '$_id', totalOutstanding: 1, totalPrincipal: 1, count: 1, _id: 0 } }
      ]);

      // Insurances summary
      const insAgg = await Insurance.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$type', totalCoverage: { $sum: '$coverageAmount' }, totalPremium: { $sum: '$premiumAmount' }, count: { $sum: 1 } } },
        { $project: { type: '$_id', totalCoverage: 1, totalPremium: 1, count: 1, _id: 0 } }
      ]);

      // Utilities summary
      const utilAgg = await Utility.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$type', totalBill: { $sum: '$billAmount' }, count: { $sum: 1 }, unpaidCount: { $sum: { $cond: [{ $eq: ['$status','unpaid'] }, 1, 0] } } } },
        { $project: { type: '$_id', totalBill: 1, count: 1, unpaidCount: 1, _id: 0 } }
      ]);

      // Transition summary (executors / beneficiaries)
      const transAgg = await Transition.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$role', count: { $sum: 1 }, accessRequests: { $sum: { $cond: [{ $eq: ['$accessRequested', true] }, 1, 0] } } } },
        { $project: { role: '$_id', count: 1, accessRequests: 1, _id: 0 } }
      ]);

      // Recent items (latest 5 of each)
      const [recentAssets, recentDebts, recentInsurances, recentUtilities, recentNominees] = await Promise.all([
        Asset.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
        Debt.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
        Insurance.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
        Utility.find({ user: userId }).sort({ dueDate: 1 }).limit(5),
        Transition.find({ user: userId }).sort({ createdAt: -1 }).limit(5)
      ]);

      // static organizations (for suggestions on dashboard) — you can move to DB if preferred
      const organizations = {
        assets: ['Barclays','Lloyds','Marcus','Natwest','HSBC','Monzo','Starling','Revoult','Vanguard','Moneyfarm','AJ Bell','Freetrade'],
        debts: ['American Express','Barclays','HSBC','Nationwide','Yorkshire Building Society','Skipton Building Society','Santander'],
        insurances: ['Aviva','Royal London','Legal & General','Scottish Widows','Liverpool Victoria','Zurich','Vitality','Admiral','Direct Line','Halifax'],
        utilities: ['British Gas','Centrica','EDF Energy','National Grid','Octopus Energy','Affinity Water','Scottish Water','Thames Water']
      };

      res.status(C.OK).json({
        summary: {
          assets: assetsAgg,
          debts: debtsAgg,
          insurances: insAgg,
          utilities: utilAgg,
          transition: transAgg
        },
        recent: {
          assets: recentAssets,
          debts: recentDebts,
          insurances: recentInsurances,
          utilities: recentUtilities,
          nominees: recentNominees
        },
        organizations
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = DashboardController;
