const router = require('express').Router();
const Ticket = require('../../models/Ticket');

// ✅ Show Support Page
router.get('/support', async (req, res, next) => {
  try {
    res.render('frontend/support', {
      title: 'Support - Placerly',
      user: req.user || null,
    });
  } catch (err) {
    next(err);
  }
});

// ✅ Handle Support Form Submission
router.post('/support', async (req, res, next) => {
  try {
    const { name, email, contactNumber, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All required fields must be filled' });
    }

    await Ticket.create({ name, email, contactNumber, message });
    res.status(201).json({ message: '✅ Your query has been submitted successfully!' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
