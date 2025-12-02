const crypto = require('crypto');

function gen6(){
  return Math.floor(100000 + Math.random()*900000).toString(); // 6 digit
}

function hashOTP(code){
  return crypto.createHash('sha256').update(code).digest('hex');
}

module.exports = { gen6, hashOTP };
