const express = require("express");
const router = express.Router();
const { auth } = require("../../middlewares/auth"); // Make sure path is correct
const ensureSubscription=require('../../middlewares/subscription');
// ✅ User Dashboard Route (Protected)
router.get("/dashboard", auth,ensureSubscription, (req, res) => {
  console.log("✅ Dashboard route hit!");
  res.render("frontend/dashboard", {
    title: "User Dashboard - Placerly",
    user: req.user || null
  });
});

module.exports = router;
