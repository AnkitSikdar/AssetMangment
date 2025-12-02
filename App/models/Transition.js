const mongoose = require('mongoose');

const transitionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref:'User', required:true, index:true },

  role: { type:String, enum:['executor','beneficiary'], required:true, index:true },

  name: { type:String, required:true, trim:true },
  email:{ type:String, trim:true, lowercase:true, required:true },
  contactNumber:{ type:String, trim:true, required:true },

  accessRequested: { type:Boolean, default:false },
  accessApproved: { type:Boolean, default:false }
}, { timestamps:true });

module.exports = mongoose.model('Transition', transitionSchema);
