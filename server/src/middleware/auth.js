const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const asyncHandler = require("./asyncHandler");
const { isJwtSecretConfigured } = require("../config/security");

const requireAuth = asyncHandler(async (request, response, next) => {
  const authorization = request.get("authorization");
  const [scheme, token, extra] = authorization ? authorization.split(" ") : [];

  if (scheme !== "Bearer" || !token || extra) {
    return response.status(401).json({ message: "Authentication required." });
  }

  try {
    if (!isJwtSecretConfigured(process.env.JWT_SECRET)) {
      return response.status(401).json({ message: "Authentication is not configured." });
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!mongoose.isValidObjectId(payload.sub)) {
      return response.status(401).json({ message: "Invalid or expired token." });
    }
    request.userId = payload.sub;
  } catch {
    return response.status(401).json({ message: "Invalid or expired token." });
  }

  const userExists = await User.exists({ _id: request.userId });
  if (!userExists) {
    return response.status(401).json({ message: "Account no longer exists." });
  }
  return next();
});

module.exports = requireAuth;
