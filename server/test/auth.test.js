require("dotenv").config();

process.env.JWT_SECRET = "test-only-secret-for-devtrack-auth-tests";

const assert = require("node:assert/strict");
const { after, before, describe, it } = require("node:test");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../src/app");
const User = require("../src/models/User");
const connectDB = require("../src/config/db");
const { isJwtSecretConfigured } = require("../src/config/security");

const testDatabaseUri = process.env.MONGODB_TEST_URI;

function isDevTrackTestDatabase(uri) {
  try {
    const databaseName = decodeURIComponent(new URL(uri).pathname.replace(/^\/+|\/+$/g, ""));
    return databaseName === "devtrack_test";
  } catch {
    return false;
  }
}

describe(
  "authentication API",
  { skip: testDatabaseUri ? false : "Set MONGODB_TEST_URI to an isolated test database." },
  () => {
    before(async () => {
      if (!isDevTrackTestDatabase(testDatabaseUri)) {
        throw new Error("MONGODB_TEST_URI must target the devtrack_test database.");
      }

      await connectDB(testDatabaseUri);
      await User.deleteMany({});
    });

    after(async () => {
      if (mongoose.connection.readyState !== 0) {
        await User.deleteMany({});
        await mongoose.disconnect();
      }
    });

    it("registers a named user and does not expose the password hash", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ada Lovelace",
        email: `ada-${Date.now()}@example.com`,
        password: "example-password",
      });

      assert.equal(response.status, 201);
      assert.equal(response.body.user.name, "Ada Lovelace");
      assert.equal(typeof response.body.token, "string");
      assert.equal("passwordHash" in response.body.user, false);
    });

    it("rejects duplicate email addresses", async () => {
      const credentials = {
        name: "First User",
        email: `duplicate-${Date.now()}@example.com`,
        password: "example-password",
      };

      assert.equal((await request(app).post("/api/auth/register").send(credentials)).status, 201);
      const duplicate = await request(app).post("/api/auth/register").send(credentials);
      assert.equal(duplicate.status, 409);
    });

    it("logs in with a case-insensitive email and returns safe user data", async () => {
      const email = `login-${Date.now()}@example.com`;
      await request(app).post("/api/auth/register").send({
        name: "Login User",
        email,
        password: "example-password",
      });

      const response = await request(app).post("/api/auth/login").send({
        email: email.toUpperCase(),
        password: "example-password",
      });

      assert.equal(response.status, 200);
      assert.equal(response.body.user.email, email);
      assert.equal("passwordHash" in response.body.user, false);
    });

    it("rejects an incorrect password", async () => {
      const email = `invalid-${Date.now()}@example.com`;
      await request(app).post("/api/auth/register").send({
        name: "Invalid User",
        email,
        password: "example-password",
      });

      const response = await request(app).post("/api/auth/login").send({
        email,
        password: "wrong-password",
      });
      assert.equal(response.status, 401);
    });

    it("accepts a password at bcrypt's 72-byte limit", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Unicode User",
        email: `unicode-${Date.now()}@example.com`,
        password: "😀".repeat(18),
      });

      assert.equal(response.status, 201);
    });

    it("restores a valid session and rejects a missing token", async () => {
      const registered = await request(app).post("/api/auth/register").send({
        name: "Session User",
        email: `session-${Date.now()}@example.com`,
        password: "example-password",
      });

      const me = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${registered.body.token}`);
      assert.equal(me.status, 200);
      assert.equal(me.body.user.name, "Session User");

      const unauthenticated = await request(app).get("/api/auth/me");
      assert.equal(unauthenticated.status, 401);
    });
  }
);

it("rejects invalid registration data before accessing the database", async () => {
  const invalidRegistration = await request(app).post("/api/auth/register").send({
    email: "not-an-email",
    password: "short",
  });
  const longUnicodePassword = "😀".repeat(18) + "A";
  const oversizedRegistration = await request(app).post("/api/auth/register").send({
    name: "Unicode User",
    email: "unicode-too-long@example.com",
    password: longUnicodePassword,
  });
  const oversizedLogin = await request(app).post("/api/auth/login").send({
    email: "user@example.com",
    password: longUnicodePassword,
  });

  assert.equal(invalidRegistration.status, 400);
  assert.equal(oversizedRegistration.status, 400);
  assert.equal(oversizedLogin.status, 400);
});

it("rejects missing and malformed authentication tokens", async () => {
  const expiredToken = jwt.sign(
    {},
    process.env.JWT_SECRET,
    { subject: "507f1f77bcf86cd799439011", expiresIn: -1 }
  );
  const missing = await request(app).get("/api/auth/me");
  const malformed = await request(app)
    .get("/api/auth/me")
    .set("Authorization", "Bearer not-a-valid-token");
  const expired = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${expiredToken}`);

  assert.equal(missing.status, 401);
  assert.equal(malformed.status, 401);
  assert.equal(expired.status, 401);
});

it("rejects the example JWT secret and secrets shorter than 32 characters", () => {
  assert.equal(isJwtSecretConfigured("replace-this-with-a-long-random-secret"), false);
  assert.equal(isJwtSecretConfigured("too-short"), false);
  assert.equal(isJwtSecretConfigured("a-random-secret-with-at-least-32-characters"), true);
});
