const C = require('../constants/httpCodes');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const Joi = require('joi');

class AdminSubscriptionController {
  static schema = Joi.object({
    name: Joi.string().required(),
    description: Joi.string().allow(''),
    price: Joi.number().required(),
    duration: Joi.string().required(),
    isActive: Joi.boolean()
  });

  static async list(req, res, next) {
    try {
      const plans = await SubscriptionPlan.find().sort({ createdAt: -1 });
      res.status(C.OK).json(plans);
    } catch (err) { next(err); }
  }

  static async create(req, res, next) {
    try {
      const data = await AdminSubscriptionController.schema.validateAsync(req.body);
      const plan = await SubscriptionPlan.create(data);
      res.status(C.CREATED).json(plan);
    } catch (err) { next(err); }
  }

  static async update(req, res, next) {
    try {
      const data = await AdminSubscriptionController.schema.validateAsync(req.body);
      const plan = await SubscriptionPlan.findByIdAndUpdate(req.params.id, data, { new: true });
      res.status(C.OK).json(plan);
    } catch (err) { next(err); }
  }

  static async remove(req, res, next) {
    try {
      await SubscriptionPlan.findByIdAndDelete(req.params.id);
      res.status(C.NO_CONTENT).send();
    } catch (err) { next(err); }
  }
}

module.exports = AdminSubscriptionController;
