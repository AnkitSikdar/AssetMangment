const express = require("express");
const router = express.Router();
const { auth, adminOnly } = require("../../middlewares/auth");

// ✅ Admin Dashboard Route (EJS)
router.get("/admin/dashboard", auth, adminOnly, (req, res) => {
  console.log("✅ Admin dashboard route hit!");
  res.render("frontend/admindashboard", {
    title: "Admin Dashboard - Placerly",
    user: req.user,
  });
});

module.exports = router;
