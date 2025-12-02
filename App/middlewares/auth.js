const C = require('../constants/httpCodes');
const { verifyAccess, verifyRefresh, signAccessToken } = require('../utils/jwt');
const User = require('../models/User');

async function auth(req, res, next) {
  try {
    // 1️⃣ Extract token from header or cookie
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    const cookieToken = req.cookies?.token;
    const jwtToken = token || cookieToken;

    if (!jwtToken) {
      // Handle both dashboard and admin pages
      if (req.originalUrl.startsWith('/dashboard') || req.originalUrl.startsWith('/admin')) {
        return res.redirect('/login');
      }

      const e = new Error('Missing access token');
      e.statusCode = C.UNAUTHORIZED;
      throw e;
    }

    // 2️⃣ Verify JWT
    const decoded = verifyAccess(jwtToken);
    const user = await User.findById(decoded.sub).select('-password -otpHash -otpExpiresAt');

    if (!user || user.isBlocked) {
      const e = new Error('User not allowed');
      e.statusCode = C.UNAUTHORIZED;
      throw e;
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('❌ Auth middleware error:', err.message);

    // Graceful redirect for both user & admin dashboards
    if (req.originalUrl.startsWith('/dashboard') || req.originalUrl.startsWith('/admin')) {
      return res.redirect('/login');
    }

    err.statusCode = err.statusCode || C.UNAUTHORIZED;
    next(err);
  }
}

// ✅ Admin role guard
function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    const e = new Error('Forbidden: Admins only');
    e.statusCode = C.FORBIDDEN;
    return next(e);
  }
  next();
}

// ✅ Refresh token handler
async function refreshToken(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      const e = new Error('Missing refresh token');
      e.statusCode = C.UNAUTHORIZED;
      throw e;
    }

    const decoded = verifyRefresh(refreshToken);
    const user = await User.findById(decoded.sub);
    if (!user || user.isBlocked) {
      const e = new Error('User not allowed');
      e.statusCode = C.UNAUTHORIZED;
      throw e;
    }

    const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role });
    res.status(C.OK).json({ accessToken });
  } catch (err) {
    err.statusCode = err.statusCode || C.UNAUTHORIZED;
    next(err);
  }
}

module.exports = { auth, adminOnly, refreshToken };
