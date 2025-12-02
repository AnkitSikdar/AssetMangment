const C = require('../constants/httpCodes');
const Joi = require('joi');
const Notification = require('../models/Notification');

class NotificationController {
  // Joi Schemas
  static createSchema = Joi.object({
    type: Joi.string().valid('system','reminder','admin','access').default('system'),
    title: Joi.string().required(),
    message: Joi.string().required(),
    refType: Joi.string().valid('asset','debt','insurance','utility','transition','reminder','none').default('none'),
    refId: Joi.string().hex().length(24).allow(null,'')
  });

  static idParamSchema = Joi.object({
    id: Joi.string().hex().length(24).required()
  });

  // 1️⃣ Create notification (system/admin use)
  static async create(req, res, next){
    try{
      const data = {
        user: req.user._id,  // or admin can override later
        ...req.body
      };
      const notif = await Notification.create(data);
      res.status(C.CREATED).json(notif);
    }catch(err){ next(err); }
  }

  // 2️⃣ List user's notifications
  static async list(req, res, next){
    try{
      const { unreadOnly } = req.query;
      const filter = { user: req.user._id, isDeleted: false };
      if (unreadOnly === 'true') filter.isRead = false;

      const notifications = await Notification.find(filter).sort({ createdAt: -1 });
      res.status(C.OK).json(notifications);
    }catch(err){ next(err); }
  }

  // 3️⃣ Mark one as read
  static async markRead(req, res, next){
    try{
      const notif = await Notification.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: { isRead: true, readAt: new Date() } },
        { new: true }
      );
      if(!notif){ const e = new Error('Notification not found'); e.statusCode = C.NOT_FOUND; throw e; }
      res.status(C.OK).json(notif);
    }catch(err){ next(err); }
  }

  // 4️⃣ Mark all as read
  static async markAllRead(req, res, next){
    try{
      await Notification.updateMany(
        { user: req.user._id, isRead: false },
        { $set: { isRead: true, readAt: new Date() } }
      );
      res.status(C.OK).json({ message: 'All notifications marked as read' });
    }catch(err){ next(err); }
  }

  // 5️⃣ Delete notification
  static async remove(req, res, next){
    try{
      const notif = await Notification.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: { isDeleted: true } },
        { new: true }
      );
      if(!notif){ const e = new Error('Notification not found'); e.statusCode = C.NOT_FOUND; throw e; }
      res.status(C.NO_CONTENT).send();
    }catch(err){ next(err); }
  }
}

module.exports = NotificationController;
