const router = require('express').Router();

// ✅ LOGIN
router.get('/login', (req, res) => {
  res.render('frontend/auth/login', { title: 'Login - Placerly' });
});

// ✅ REGISTER
router.get('/register', (req, res) => {
  res.render('frontend/auth/register', { title: 'Register - Placerly' });
});

// ✅ FORGOT PASSWORD
router.get('/forgot-password', (req, res) => {
  res.render('frontend/auth/forgot-password', { title: 'Forgot Password - Placerly' });
});

// ✅ RESET PASSWORD
router.get('/reset-password', (req, res) => {
  res.render('frontend/auth/reset-password', { title: 'Reset Password - Placerly' });
});

module.exports = router;
