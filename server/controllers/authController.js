const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");
const authSessionModel = require("../models/authSessionModel");
const passwordResetModel = require("../models/passwordResetModel");
const { sendEmail } = require("../utils/emailSender");
const pool = require("../config/db");

const getActivePlanName = async (userId, isPremium) => {
  try {
    const latestPaymentResult = await pool.query(
      `SELECT plan_name, expiry_date, is_payment
       FROM payment_info
       WHERE user_id = $1
       ORDER BY expiry_date DESC, created_date DESC
       LIMIT 1`,
      [userId]
    );

    let active_plan_name = "Free";
    if (latestPaymentResult.rowCount > 0) {
      const latestPayment = latestPaymentResult.rows[0];
      const now = new Date();
      const expiry = new Date(latestPayment.expiry_date);
      if (expiry > now && latestPayment.is_payment === true) {
        active_plan_name = latestPayment.plan_name;
      }
    }

    // Fallback: if user is flagged premium in users table but active plan fell back to Free
    if (isPremium && active_plan_name === "Free") {
      active_plan_name = "Premium Access (Manual Override)";
    }

    return active_plan_name;
  } catch (error) {
    console.error("Error in getActivePlanName helper:", error);
    return isPremium ? "Premium Access (Manual Override)" : "Free";
  }
};

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_ACCESS_SECRET || "secret_access",
    { expiresIn: "15m" },
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET || "secret_refresh",
    { expiresIn: "7d" },
  );

  return { accessToken, refreshToken };
};

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Please provide all required fields" });
    }

    const existingUser = await userModel.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await userModel.createUser(name, email, hashedPassword);

    res
      .status(201)
      .json({
        message: "User created successfully",
        user: { id: newUser.id, name: newUser.name, email: newUser.email },
      });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const { accessToken, refreshToken } = generateTokens(user);

    const userAgent = req.headers["user-agent"] || "";
    const ipAddress = req.ip || req.connection.remoteAddress || "";
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await authSessionModel.createSession(
      user.id,
      refreshToken,
      userAgent,
      ipAddress,
      expiresAt,
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      // NO maxAge or expires - Strict session cookie
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      // NO maxAge or expires - Strict session cookie
    });

    const activePlanName = await getActivePlanName(user.id, user.is_premium === true);

    res.json({
      message: "Logged in successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        is_premium: user.is_premium === true,
        is_admin: user.is_admin === true,
        role: user.role || (user.is_admin === true ? "admin" : "user"),
        active_plan_name: activePlanName,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const logout = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;
    if (refreshToken) {
      await authSessionModel.invalidateSession(refreshToken);
    }

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      return res.status(401).json({ error: "No refresh token provided" });
    }

    const session = await authSessionModel.getSessionByToken(refreshToken);
    if (!session || session.expires_at < new Date()) {
      await authSessionModel.invalidateSession(refreshToken);
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");
      return res
        .status(401)
        .json({ error: "Invalid or expired refresh token" });
    }

    const user = await userModel.getUserById(session.user_id);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    const { accessToken } = generateTokens(user);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    res.json({ accessToken });
  } catch (error) {
    console.error("Refresh token error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const me = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await userModel.getUserById(userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const activePlanName = await getActivePlanName(user.id, user.is_premium === true);

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        is_premium: user.is_premium === true,
        is_admin: user.is_admin === true,
        role: user.role || (user.is_admin === true ? "admin" : "user"),
        created_at: user.created_at,
        active_plan_name: activePlanName,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    const user = await userModel.getUserByEmail(email);
    if (!user) {
      return res.json({
        message: "If an account with that email exists, an OTP has been sent.",
      });
    }

    const recentOTPs = await passwordResetModel.countRecentOTPs(email, 10);
    if (recentOTPs >= 3) {
      return res.status(429).json({ error: "Try later" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await passwordResetModel.saveOTP(user.id, email, otp, expiresAt);

    await sendEmail({
      to: email,
      subject: "Password Reset OTP",
      text: `Your OTP is ${otp} (valid for 5 minutes)`,
    });

    res.json({
      message: "If an account with that email exists, an OTP has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp)
      return res.status(400).json({ error: "Email and OTP are required" });

    const latestOTP = await passwordResetModel.getLatestValidOTP(email);
    if (!latestOTP) {
      return res.status(400).json({ error: "OTP expired" });
    }

    if (latestOTP.otp !== otp) {
      return res.status(400).json({ error: "Incorrect OTP" });
    }

    await passwordResetModel.markOTPAsUsed(latestOTP.id);

    const resetToken = jwt.sign(
      { email },
      process.env.JWT_ACCESS_SECRET || "secret_access",
      { expiresIn: "15m" },
    );

    res.json({ message: "OTP verified successfully", resetToken });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, newPassword, resetToken } = req.body;
    if (!email || !newPassword || !resetToken) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      const decoded = jwt.verify(
        resetToken,
        process.env.JWT_ACCESS_SECRET || "secret_access",
      );
      if (decoded.email !== email) {
        return res.status(400).json({ error: "Invalid token for this email" });
      }
    } catch (err) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    const user = await userModel.getUserByEmail(email);
    if (!user) return res.status(404).json({ error: "User not found" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await userModel.updateUserPassword(user.id, hashedPassword);

    res.json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  signup,
  login,
  logout,
  refreshToken,
  me,
  forgotPassword,
  verifyOTP,
  resetPassword,
};
