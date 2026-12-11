const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const express = require("express");
const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");
const requireAuth = require("../middleware/auth");
const { isJwtSecretConfigured } = require("../config/security");

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const dummyPasswordHash = bcrypt.hashSync("not-a-real-user-password", 10);

function validateCredentials({ name, email, password }, includeName) {
  if (includeName && (typeof name !== "string" || !name.trim() || name.trim().length > 80)) {
    return "Name is required and must be 80 characters or fewer.";
  }
  if (typeof email !== "string" || !emailPattern.test(email.trim()) || email.trim().length > 254) {
    return "Enter a valid email address.";
  }
  if (
    typeof password !== "string" ||
    Array.from(password).length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return "Password must be at least 8 characters and no more than 72 UTF-8 bytes.";
  }
  return null;
}

function createToken(userId) {
  if (!isJwtSecretConfigured(process.env.JWT_SECRET)) {
    throw new Error("JWT_SECRET must be a private random value of at least 32 characters.");
  }

  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: userId.toString(),
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

function safeUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

router.post(
  "/register",
  asyncHandler(async (request, response) => {
    const { name, email, password } = request.body || {};
    const validationMessage = validateCredentials({ name, email, password }, true);
    if (validationMessage) {
      return response.status(400).json({ message: validationMessage });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 10);
    let user;

    try {
      user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
      });
    } catch (error) {
      if (error.code === 11000) {
        return response.status(409).json({ message: "An account with this email already exists." });
      }
      throw error;
    }

    return response.status(201).json({
      token: createToken(user.id),
      user: safeUser(user),
    });
  })
);

router.post(
  "/login",
  asyncHandler(async (request, response) => {
    const { email, password } = request.body || {};
    const validationMessage = validateCredentials({ email, password }, false);
    if (validationMessage) {
      return response.status(400).json({ message: validationMessage });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    const passwordMatches = await bcrypt.compare(password, user ? user.passwordHash : dummyPasswordHash);
    if (!user || !passwordMatches) {
      return response.status(401).json({ message: "Email or password is incorrect." });
    }

    return response.status(200).json({
      token: createToken(user.id),
      user: safeUser(user),
    });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (request, response) => {
    const user = await User.findById(request.userId);
    if (!user) {
      return response.status(401).json({ message: "Account no longer exists." });
    }

    return response.status(200).json({ user: safeUser(user) });
  })
);

module.exports = router;
