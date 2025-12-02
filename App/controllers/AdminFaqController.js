const C = require('../constants/httpCodes');
const FAQ = require('../models/FAQ');
const Joi = require('joi');

class AdminFaqController {
  static schema = Joi.object({
    question: Joi.string().required(),
    answer: Joi.string().required()
  });

  static async list(req, res, next) {
    try { res.status(C.OK).json(await FAQ.find().sort({ createdAt: -1 })); } catch (err) { next(err); }
  }

  static async create(req, res, next) {
    try { res.status(C.CREATED).json(await FAQ.create(req.body)); } catch (err) { next(err); }
  }

  static async update(req, res, next) {
    try { res.status(C.OK).json(await FAQ.findByIdAndUpdate(req.params.id, req.body, { new: true })); } catch (err) { next(err); }
  }

  static async remove(req, res, next) {
    try { await FAQ.findByIdAndDelete(req.params.id); res.status(C.NO_CONTENT).send(); } catch (err) { next(err); }
  }
}

module.exports = AdminFaqController;
