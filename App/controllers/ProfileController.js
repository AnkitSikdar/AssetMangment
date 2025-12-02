const Joi = require('joi');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Ticket = require('../models/Ticket');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');
const C = require('../constants/httpCodes');

class ProfileController {
  // ========== 1️⃣ GET PROFILE ==========
  static async getProfile(req, res, next) {
    try {
      const user = await User.findById(req.user._id).select('-password -otpHash -otpExpiresAt');
      if (!user) return res.status(C.NOT_FOUND).json({ error: 'User not found' });
      res.status(C.OK).json(user);
    } catch (err) {
      next(err);
    }
  }

static async updateProfile(req, res, next) {
  try {
  console.log("🔥🔥🔥 BACKEND: updateProfile() reached!");
  console.log("🧾 Body:", req.body);
  console.log("📸 File:", req.file ? req.file.originalname : "No file uploaded");

    const updateData = {};

    // Basic text fields
    if (req.body.firstName) updateData.firstName = req.body.firstName;
    if (req.body.lastName) updateData.lastName = req.body.lastName;
    if (req.body.email) updateData.email = req.body.email;
    if (req.body.phone) updateData.phone = req.body.phone;

    // ✅ Handle profile image upload
    if (req.file) {
      console.log("📸 Uploading profile image to Cloudinary...");

      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'placerly/avatars',
            transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }]
          },
          (err, result) => (err ? reject(err) : resolve(result))
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });

      console.log("✅ Image uploaded:", uploadResult.secure_url);
      updateData.avatar = uploadResult.secure_url;
    }

    console.log("🧾 Updating user with data:", updateData);

    // ✅ Save updated data
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, strict: false }
    ).select('-password -otpHash -otpExpiresAt');

    if (!updatedUser) {
      const e = new Error('User not found');
      e.statusCode = 404;
      throw e;
    }

    console.log("✅ MongoDB avatar field:", updatedUser.avatar);

    res.status(200).json({
      message: 'Profile updated successfully',
      user: updatedUser
    });

  } catch (err) {
    console.error("❌ Error in updateProfile:", err);
    next(err);
  }
}


  // ========== 3️⃣ CHANGE PASSWORD ==========
  static async changePassword(req, res, next) {
    try {
      const { oldPassword, newPassword } = req.body;
      const user = await User.findById(req.user._id);
      if (!user || !user.password) return res.status(C.BAD_REQUEST).json({ error: 'Password not set' });

      const match = await bcrypt.compare(oldPassword, user.password);
      if (!match) return res.status(C.UNAUTHORIZED).json({ error: 'Old password is incorrect' });

      user.password = newPassword;
      await user.save();
      res.status(C.OK).json({ message: 'Password updated successfully' });
    } catch (err) {
      next(err);
    }
  }

  // ========== 4️⃣ HELP & SUPPORT ==========
  static async helpAndSupport(req, res, next) {
    try {
      const { name, email, contactNumber, message } = req.body;
      const ticket = await Ticket.create({ name, email, contactNumber, message, status: 'open' });
      res.status(C.CREATED).json({ message: 'Support request submitted', ticketId: ticket._id });
    } catch (err) {
      next(err);
    }
  }

  // ========== 5️⃣ LOGOUT ==========
  static async logout(req, res, next) {
    try {
      res.status(C.OK).json({ message: 'Logged out successfully' });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ProfileController;
