const jwt = require('jsonwebtoken');
const authSessionModel = require('../models/authSessionModel');
const userModel = require('../models/userModel');

const verifyAccessToken = async (req, res, next) => {
  try {
    const accessToken = req.cookies?.accessToken;

    // ✅ STEP 1: Try access token
    if (accessToken) {
      try {
        const decoded = jwt.verify(
          accessToken,
          process.env.JWT_ACCESS_SECRET || 'secret_access'
        );

        req.user = decoded; // { id, email }
        return next();
      } catch (err) {
        console.log('Access token expired, trying refresh...');
      }
    }

    // ❌ No access token → try refresh
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Please login again.'
      });
    }

    // ✅ STEP 2: Verify refresh token
    let decodedRefresh;
    try {
      decodedRefresh = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET || 'secret_refresh'
      );
    } catch (err) {
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');

      return res.status(401).json({
        success: false,
        message: 'Session expired. Please login again.'
      });
    }

    // ✅ STEP 3: Check DB session
    const session = await authSessionModel.getSessionByToken(refreshToken);

    if (!session || !session.is_valid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session. Please login again.'
      });
    }

    if (new Date(session.expires_at) < new Date()) {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please login again.'
      });
    }

    // ✅ STEP 4: Get user
    const user = await userModel.getUserById(session.user_id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // ✅ STEP 5: Generate new access token
    const newAccessToken = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_ACCESS_SECRET || 'secret_access',
      { expiresIn: '15m' }
    );

    // ✅ STEP 6: Set new cookie
    res.cookie('accessToken', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    req.user = { id: user.id, email: user.email };

    next();

  } catch (error) {
    console.error('Auth middleware error:', error);

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    return res.status(500).json({
      success: false,
      message: 'Internal server error in auth'
    });
  }
};

module.exports = { verifyAccessToken };