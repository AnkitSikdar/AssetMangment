const C = require('../constants/httpCodes');
const Joi = require('joi');
const dayjs = require('dayjs');
const Reminder = require('../models/Reminder');

class ReminderController {
  // ----- Joi Schemas -----
  static createSchema = Joi.object({
    refType: Joi.string().valid('asset','debt','insurance','utility','transition','custom').required(),
    refId: Joi.string().hex().length(24).allow(null,''),
    remindAt: Joi.date().required(),
    recurrence: Joi.string().valid('none','daily','weekly','monthly','yearly').default('none'),
    channelEmail: Joi.boolean().default(true),
    channelNotification: Joi.boolean().default(false),
    subject: Joi.string().required(),
    message: Joi.string().required()
  });

  static idParamSchema = Joi.object({
    id: Joi.string().hex().length(24).required()
  });

  static updateSchema = Joi.object({
    remindAt: Joi.date(),
    recurrence: Joi.string().valid('none','daily','weekly','monthly','yearly'),
    channelEmail: Joi.boolean(),
    channelNotification: Joi.boolean(),
    subject: Joi.string(),
    message: Joi.string(),
    isActive: Joi.boolean()
  });

  // ----- Methods -----

  // Create reminder
  static async create(req, res, next){
    try{
      const payload = {
        user: req.user._id,
        refType: req.body.refType,
        refId: req.body.refId || null,
        remindAt: req.body.remindAt,
        recurrence: req.body.recurrence || 'none',
        channelEmail: req.body.channelEmail !== undefined ? req.body.channelEmail : true,
        channelNotification: req.body.channelNotification || false,
        subject: req.body.subject,
        message: req.body.message
      };
      const reminder = await Reminder.create(payload);
      res.status(C.CREATED).json(reminder);
    }catch(err){ next(err); }
  }

  // List user reminders (optionally upcoming only)
  static async list(req, res, next){
    try{
      const { upcoming } = req.query;
      const q = { user: req.user._id, isActive: true };
      if (upcoming === 'true') q.remindAt = { $gte: new Date() };
      const reminders = await Reminder.find(q).sort({ remindAt: 1 });
      res.status(C.OK).json(reminders);
    }catch(err){ next(err); }
  }

  // Get single reminder
  static async get(req, res, next){
    try{
      const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user._id, isActive: true });
      if (!reminder) { const e = new Error('Reminder not found'); e.statusCode = C.NOT_FOUND; throw e; }
      res.status(C.OK).json(reminder);
    }catch(err){ next(err); }
  }

  // Update reminder
  static async update(req, res, next){
    try{
      const reminder = await Reminder.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: req.body },
        { new: true }
      );
      if (!reminder) { const e = new Error('Reminder not found'); e.statusCode = C.NOT_FOUND; throw e; }
      res.status(C.OK).json(reminder);
    }catch(err){ next(err); }
  }

  // Delete (soft)
  static async remove(req, res, next){
    try{
      const reminder = await Reminder.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: { isActive: false } },
        { new: true }
      );
      if (!reminder) { const e = new Error('Reminder not found'); e.statusCode = C.NOT_FOUND; throw e; }
      res.status(C.NO_CONTENT).send();
    }catch(err){ next(err); }
  }

  // Manually mark as sent (admin or user)
  static async markSent(req, res, next){
    try{
      const reminder = await Reminder.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: { sent: true, lastSentAt: new Date() } },
        { new: true }
      );
      if (!reminder) { const e = new Error('Reminder not found'); e.statusCode = C.NOT_FOUND; throw e; }
      res.status(C.OK).json(reminder);
    }catch(err){ next(err); }
  }
}

module.exports = ReminderController;
