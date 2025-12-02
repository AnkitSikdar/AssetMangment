const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  title: String,
  slug: { type:String, index:true, unique:true },
  coverImage: String,
  excerpt: String,
  content: String,
  published: { type:Boolean, default:false },
  author: { type: mongoose.Schema.Types.ObjectId, ref:'User' }
}, { timestamps:true });
module.exports = mongoose.model('Blog', schema);
