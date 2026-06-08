const jwt = require("jsonwebtoken");
const authSessionModel = require("../models/authSessionModel");
const userModel = require("../models/userModel");

const verifyAccessToken = async (req, res, next) => {
  try {
    let accessToken = req.cookies?.accessToken;
    
    // Allow Authorization header to override cookie (used for impersonation)
    if (req.headers.authorization?.startsWith("Bearer ")) {
      accessToken = req.headers.authorization.split(" ")[1];
    }

    if (accessToken) {
      try {
        const decoded = jwt.verify(
          accessToken,
          process.env.JWT_ACCESS_SECRET || "secret_access",
        );

        const user = await userModel.getUserById(decoded.id);
        if (!user) {
          return res.status(401).json({
            success: false,
            message: "User not found",
          });
        }

        req.user = {
          id: user.id,
          email: user.email,
          role: user.role || (user.is_admin === true ? "admin" : "user"),
          is_admin: user.is_admin === true,
        };
        return next();
      } catch (err) {
        console.log("Access token expired, trying refresh...");
      }
    }

    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Please login again.",
      });
    }

    let decodedRefresh;
    try {
      decodedRefresh = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET || "secret_refresh",
      );
    } catch (err) {
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");

      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
    }

    const session = await authSessionModel.getSessionByToken(refreshToken);

    if (!session || !session.is_valid) {
      return res.status(401).json({
        success: false,
        message: "Invalid session. Please login again.",
      });
    }

    if (new Date(session.expires_at) < new Date()) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
    }

    const user = await userModel.getUserById(session.user_id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    const newAccessToken = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_ACCESS_SECRET || "secret_access",
      { expiresIn: "15m" },
    );

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role || (user.is_admin === true ? "admin" : "user"),
      is_admin: user.is_admin === true,
    };

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return res.status(500).json({
      success: false,
      message: "Internal server error in auth",
    });
  }
};

// isAdmin allows both 'admin' and 'superadmin' roles
const isAdmin = (req, res, next) => {
  const userRole = req.user?.role;
  if (userRole === "admin" || userRole === "superadmin") {
    return next();
  }
  return res.status(403).json({ message: "Admin access denied." });
};

// isSuperAdmin only allows 'superadmin' role
const isSuperAdmin = (req, res, next) => {
  if (req.user?.role === "superadmin") {
    return next();
  }
  return res.status(403).json({ message: "Superadmin access denied." });
};

// Dynamic RBAC middleware factory - allows specifying multiple allowed roles
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Requires one of the following roles: ${allowedRoles.join(", ")}`,
      });
    }
    return next();
  };
};

module.exports = { verifyAccessToken, isAdmin, isSuperAdmin, requireRole };
