const Payment = require("../models/Payment");
const User = require("../models/User");

async function ensureSubscription(req, res, next) {
  try {
    if (req.user.role === "admin") return next();

    // Fetch full updated user
    const user = await User.findById(req.user._id);

    // ❌ IF no subscription
    if (!user.isSubscribed) {
      return res.redirect("/subscription");
    }

    // ❌ IF subscription expired
    if (user.subscriptionEndsAt && user.subscriptionEndsAt < new Date()) {
      return res.redirect("/subscription");
    }

    next();
  } catch (err) {
    console.error("❌ Subscription check error:", err);
    return res.redirect("/subscription");
  }
}

module.exports = ensureSubscription;
