const C = require('../constants/httpCodes');
const Joi = require('joi');
const bcrypt = require('bcrypt');
const dayjs = require('dayjs');
const User = require('../models/User');
const transporter = require('../config/mailer');
const { gen6, hashOTP } = require('../utils/otp');
const { signAccessToken, signRefreshToken } = require('../utils/jwt');

class AuthController {

  // ====== JOI Schemas ======
  static registerSchema = Joi.object({
    firstName: Joi.string().min(2).required(),
    lastName:  Joi.string().min(1).required(),
    email:     Joi.string().email().required(),
    phone:     Joi.string().allow('', null),
    country:   Joi.string().default('India'),
    acceptedTerms: Joi.boolean().valid(true).required(),
    password:  Joi.string().min(6).required()
  });

  static loginSchema = Joi.object({
    email:    Joi.string().email().required(),
    password: Joi.string().min(6).required()
  });

  static requestOtpSchema = Joi.object({
    email: Joi.string().email().required()
  });

  static verifyOtpSchema = Joi.object({
    email: Joi.string().email().required(),
    otp:   Joi.string().length(6).regex(/^\d{6}$/).required()
  });

  static forgotSchema = Joi.object({
    email: Joi.string().email().required()
  });

  static resetSchema = Joi.object({
    email: Joi.string().email().required(),
    code: Joi.string().length(6).regex(/^\d{6}$/).required(),
    newPassword: Joi.string().min(6).required()
  });
      
  static changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required()
});

static async changePassword(req, res, next){
  try{
    const user = req.user;
    if(!user.password){ 
      const e = new Error('User has no password set. use reset password'); 
      e.statusCode = 400; throw e; 
    }

    const ok = await bcrypt.compare(req.body.oldPassword, user.password);
    if(!ok){
      const e = new Error('Old password incorrect'); e.statusCode = 401; throw e;
    }

    user.password = req.body.newPassword; // will hash
    await user.save();

    res.status(200).json({ message:'Password changed successfully' });
  }catch(err){ next(err); }
}

  // ====== METHODS ======

  // Register (for password login availability)
static async register(req, res, next) {
  try {
    const { firstName, lastName, email, phone, country, password, acceptedTerms } = req.body;

    // 1️⃣ Check existing user
    const exists = await User.findOne({ email });
    if (exists) {
      const e = new Error('Email already registered. Please log in instead.');
      e.statusCode = C.CONFLICT;
      throw e;
    }

    // 2️⃣ Validate accepted terms
    if (!acceptedTerms) {
      const e = new Error('You must accept the Terms & Conditions to continue.');
      e.statusCode = C.BAD_REQUEST;
      throw e;
    }

    // 3️⃣ Basic name check
    if (!firstName || !lastName) {
      const e = new Error('First and last name are required.');
      e.statusCode = C.BAD_REQUEST;
      throw e;
    }

    // 4️⃣ Hash password
    const bcrypt = require('bcrypt');
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5️⃣ Create user
    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      country: country || 'India',
      password: hashedPassword,
      acceptedTerms
    });

    // 🔥 6️⃣ Generate tokens immediately (like login does)
    const payload = { sub: user._id.toString(), role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // 7️⃣ Response with tokens
    res.status(C.CREATED).json({
      message: 'Account created successfully!',
      accessToken,
      refreshToken,
      user: { 
        id: user._id, 
        email: user.email, 
        name: `${user.firstName} ${user.lastName}`,
        role: user.role
      }
    });

  } catch (err) {
    if (err.code === 11000) {
      err.message = 'Email already exists.';
      err.statusCode = C.CONFLICT;
    }
    next(err);
  }
}

  // Password Login
  static async login(req, res, next){
    try{
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if(!user || user.isBlocked){ const e = new Error('Invalid credentials'); e.statusCode = C.UNAUTHORIZED; throw e; }
      if(!user.password){ const e = new Error('Password not set. Use OTP login or reset password.'); e.statusCode = C.BAD_REQUEST; throw e; }
      const ok = await bcrypt.compare(password, user.password);
      if(!ok){ const e = new Error('Invalid credentials'); e.statusCode = C.UNAUTHORIZED; throw e; }
      const payload = { sub: user._id.toString(), role: user.role };
      const accessToken = signAccessToken(payload);
      const refreshToken = signRefreshToken(payload);
      res.status(C.OK).json({ accessToken, refreshToken, user: { id:user._id, email:user.email, role:user.role ,subscriptionActive: user.subscriptionEndsAt && user.subscriptionEndsAt > new Date()} });
    }catch(err){ next(err); }
  }

  // OTP login: step 1 — request OTP
 static async requestOtp(req, res, next){
  try {
    const { email } = req.body;

    // 1️⃣ Check if the user exists first
    const user = await User.findOne({ email });
    if (!user) {
      const e = new Error("No account found with this email. Please register first.");
      e.statusCode = C.NOT_FOUND;
      throw e;
    }

    // 2️⃣ Generate OTP
    const code = gen6();
    user.otpHash = hashOTP(code);
    user.otpExpiresAt = dayjs().add(10, 'minute').toDate();
    await user.save();

    // 3️⃣ Send OTP to existing user
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: email,
      subject: 'Login OTP',
      html: `<p>Your OTP code is <b>${code}</b>. It expires in 10 minutes.</p>`
    });

    res.status(C.OK).json({ message: 'OTP sent to registered email.' });
  } catch (err) {
    next(err);
  }
}


  // OTP login: step 2 — verify OTP and issue tokens
 static async verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body;

    // 1️⃣ Validate user existence
    const user = await User.findOne({ email });
    if (!user) {
      const e = new Error("No account found with this email. Please register first.");
      e.statusCode = C.NOT_FOUND;
      throw e;
    }

    // 2️⃣ Check if user is blocked
    if (user.isBlocked) {
      const e = new Error("Your account is blocked. Contact support.");
      e.statusCode = C.FORBIDDEN;
      throw e;
    }

    // 3️⃣ Ensure OTP was requested
    if (!user.otpHash || !user.otpExpiresAt) {
      const e = new Error("OTP not requested for this account.");
      e.statusCode = C.BAD_REQUEST;
      throw e;
    }

    // 4️⃣ Check if OTP expired
    if (dayjs().isAfter(dayjs(user.otpExpiresAt))) {
      user.otpHash = undefined;
      user.otpExpiresAt = undefined;
      await user.save();
      const e = new Error("OTP has expired. Please request a new one.");
      e.statusCode = C.BAD_REQUEST;
      throw e;
    }

    // 5️⃣ Verify OTP code
    if (user.otpHash !== hashOTP(otp)) {
      const e = new Error("Invalid OTP code. Please try again.");
      e.statusCode = C.UNAUTHORIZED;
      throw e;
    }

    // 6️⃣ Cleanup OTP fields
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    // 7️⃣ Generate tokens and respond
    const payload = { sub: user._id.toString(), role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    res.status(C.OK).json({
      message: "OTP verified successfully!",
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        name: `${user.firstName || ""} ${user.lastName || ""}`.trim()
      }
    });
  } catch (err) {
    next(err);
  }
}

  // Forgot password (Method A: 6-digit code)
  static async forgotPassword(req, res, next){
    try{
      const { email } = req.body;
      const user = await User.findOne({ email });
      if(!user){ return res.status(C.OK).json({ message: 'If account exists, email sent' }); }
      const code = gen6();
      user.otpHash = hashOTP(code);
      user.otpExpiresAt = dayjs().add(15,'minute').toDate();
      await user.save();

      await transporter.sendMail({
        from: process.env.MAIL_USER,
        to: email,
        subject: 'Password Reset Code',
        html: `<p>Your reset code is <b>${code}</b>. It expires in 15 minutes.</p>`
      });

      res.status(C.OK).json({ message: 'Reset code sent' });
    }catch(err){ next(err); }
  }

  static async resetPassword(req, res, next){
    try{
      const { email, code, newPassword } = req.body;
      const user = await User.findOne({ email });
      if(!user || !user.otpHash || !user.otpExpiresAt){ const e = new Error('Reset not initiated'); e.statusCode = C.BAD_REQUEST; throw e; }
      if(dayjs().isAfter(dayjs(user.otpExpiresAt))){ const e = new Error('Code expired'); e.statusCode = C.BAD_REQUEST; throw e; }
      if(user.otpHash !== hashOTP(code)){ const e = new Error('Invalid code'); e.statusCode = C.UNAUTHORIZED; throw e; }

      user.password = newPassword; // will hash via pre('save')
      user.otpHash = undefined;
      user.otpExpiresAt = undefined;
      await user.save();

      res.status(C.OK).json({ message: 'Password updated' });
    }catch(err){ next(err); }
  }

  static async changePassword(req, res, next){
  try{
    const user = req.user;
    if(!user.password){ 
      const e = new Error('User has no password set. use reset password'); 
      e.statusCode = 400; throw e; 
    }

    const ok = await bcrypt.compare(req.body.oldPassword, user.password);
    if(!ok){
      const e = new Error('Old password incorrect'); e.statusCode = 401; throw e;
    }

    user.password = req.body.newPassword; // will hash
    await user.save();

    res.status(200).json({ message:'Password changed successfully' });
  }catch(err){ next(err); }
}
}

module.exports = AuthController;
