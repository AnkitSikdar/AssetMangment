const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  question: String,
  answer: String,
  order: Number
}, { timestamps:true });
module.exports = mongoose.model('FAQ', schema);
