const C = require('../constants/httpCodes');
const Ticket = require('../models/Ticket');
const transporter = require('../config/mailer');
const User = require('../models/User');

class AdminSupportController {
  // ✅ List all tickets
  static async list(req, res, next) {
    try {
      const tickets = await Ticket.find()
        .populate('assignedTo', 'firstName lastName email')
        .sort({ createdAt: -1 });
      res.status(C.OK).json(tickets);
    } catch (err) { next(err); }
  }

  // ✅ Get single ticket
  static async get(req, res, next) {
    try {
      const ticket = await Ticket.findById(req.params.id)
        .populate('assignedTo', 'firstName lastName email');
      if (!ticket) {
        const e = new Error('Ticket not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      res.status(C.OK).json(ticket);
    } catch (err) { next(err); }
  }

  // ✅ Assign ticket to an admin
  static async assign(req, res, next) {
    try {
      const ticket = await Ticket.findByIdAndUpdate(
        req.params.id,
        { assignedTo: req.user._id, status: 'in-progress' },
        { new: true }
      );
      if (!ticket) {
        const e = new Error('Ticket not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }
      res.status(C.OK).json(ticket);
    } catch (err) { next(err); }
  }

  // ✅ Admin replies to a ticket
  static async reply(req, res, next) {
    try {
      const ticket = await Ticket.findById(req.params.id);
      if (!ticket) {
        const e = new Error('Ticket not found');
        e.statusCode = C.NOT_FOUND;
        throw e;
      }

      ticket.response = req.body.response;
      ticket.status = 'closed';
      await ticket.save();

      await transporter.sendMail({
        from: process.env.MAIL_USER,
        to: ticket.email,
        subject: 'Support Response - Placerly',
        html: `
          <h3>Dear ${ticket.name},</h3>
          <p>${req.body.response}</p>
          <p>Best regards,<br>Placerly Support Team</p>
        `
      });

      res.status(C.OK).json({ message: 'Reply sent and ticket closed.' });
    } catch (err) { next(err); }
  }

  // ✅ Delete ticket
  static async remove(req, res, next) {
    try {
      await Ticket.findByIdAndDelete(req.params.id);
      res.status(C.NO_CONTENT).send();
    } catch (err) { next(err); }
  }
}

module.exports = AdminSupportController;
