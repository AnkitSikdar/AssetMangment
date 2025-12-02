const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: String,
  email: String,
  contactNumber: String,
  message: String,
  status: { type:String, enum:['open','in-progress','closed'], default:'open' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref:'User', default:null },
  response: String
}, { timestamps:true });
module.exports = mongoose.model('Ticket', schema);
