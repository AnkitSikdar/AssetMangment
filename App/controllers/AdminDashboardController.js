const C = require('../constants/httpCodes');
const User = require('../models/User');
const Asset = require('../models/Asset');
const Debt = require('../models/Debt');
const Insurance = require('../models/Insurance');
const Utility = require('../models/Utility');
const Ticket = require('../models/Ticket');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const Blog = require('../models/Blog');
const FAQ = require('../models/FAQ');


class AdminDashboardController {
  /**
   * GET /api/admin/dashboard/overview
   * Returns analytics data and recent entries for the admin dashboard.
   */
  static async overview(req, res, next) {
    try {
      // === Totals ===
      const [
        totalUsers,
        totalAssets,
        totalDebts,
        totalInsurances,
        totalUtilities,
        totalTickets,
        totalBlogs,
        totalFaqs,
        totalCmsPages,
        totalPlans
      ] = await Promise.all([
        User.countDocuments(),
        Asset.countDocuments(),
        Debt.countDocuments(),
        Insurance.countDocuments(),
        Utility.countDocuments(),
        Ticket.countDocuments(),
        Blog.countDocuments(),
        FAQ.countDocuments(),
  
        SubscriptionPlan.countDocuments()
      ]);

      // === Aggregate stats ===
      const assetsAgg = await Asset.aggregate([
        { $group: { _id: '$type', totalBalance: { $sum: '$balance' }, count: { $sum: 1 } } },
        { $project: { type: '$_id', totalBalance: 1, count: 1, _id: 0 } }
      ]);

      const debtsAgg = await Debt.aggregate([
        { $group: {
          _id: '$type',
          totalOutstanding: { $sum: '$outstandingAmount' },
          totalPrincipal: { $sum: '$principalAmount' },
          count: { $sum: 1 }
        }},
        { $project: { type: '$_id', totalOutstanding: 1, totalPrincipal: 1, count: 1, _id: 0 } }
      ]);

      const insAgg = await Insurance.aggregate([
        { $group: {
          _id: '$type',
          totalCoverage: { $sum: '$coverageAmount' },
          totalPremium: { $sum: '$premiumAmount' },
          count: { $sum: 1 }
        }},
        { $project: { type: '$_id', totalCoverage: 1, totalPremium: 1, count: 1, _id: 0 } }
      ]);

      const utilAgg = await Utility.aggregate([
        { $group: {
          _id: '$type',
          totalBill: { $sum: '$billAmount' },
          count: { $sum: 1 },
          unpaidCount: { $sum: { $cond: [{ $eq: ['$status', 'unpaid'] }, 1, 0] } }
        }},
        { $project: { type: '$_id', totalBill: 1, count: 1, unpaidCount: 1, _id: 0 } }
      ]);

      // === Recent data ===
      const [
        recentUsers,
        recentAssets,
        recentDebts,
        recentInsurances,
        recentUtilities,
        recentTickets,
        recentBlogs
      ] = await Promise.all([
        User.find().sort({ createdAt: -1 }).limit(5).select('firstName lastName email role createdAt'),
        Asset.find().sort({ createdAt: -1 }).limit(5),
        Debt.find().sort({ createdAt: -1 }).limit(5),
        Insurance.find().sort({ createdAt: -1 }).limit(5),
        Utility.find().sort({ createdAt: -1 }).limit(5),
        Ticket.find().sort({ createdAt: -1 }).limit(5),
        Blog.find().sort({ createdAt: -1 }).limit(5).select('title createdAt published')
      ]);

      // === Return data ===
      res.status(C.OK).json({
        totals: {
          totalUsers,
          totalAssets,
          totalDebts,
          totalInsurances,
          totalUtilities,
          totalTickets,
          totalBlogs,
          totalFaqs,
          totalPlans
        },
        summary: {
          assets: assetsAgg,
          debts: debtsAgg,
          insurances: insAgg,
          utilities: utilAgg
        },
        recent: {
          users: recentUsers,
          assets: recentAssets,
          debts: recentDebts,
          insurances: recentInsurances,
          utilities: recentUtilities,
          tickets: recentTickets,
          blogs: recentBlogs
        }
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = AdminDashboardController;
