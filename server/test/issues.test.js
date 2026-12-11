require("dotenv").config();

process.env.JWT_SECRET = "test-only-secret-for-devtrack-issue-tests";

const assert = require("node:assert/strict");
const { after, before, describe, it } = require("node:test");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../src/app");
const connectDB = require("../src/config/db");
const Issue = require("../src/models/Issue");
const User = require("../src/models/User");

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
  "issues API",
  { skip: testDatabaseUri ? false : "Set MONGODB_TEST_URI to an isolated test database." },
  () => {
    before(async () => {
      if (!isDevTrackTestDatabase(testDatabaseUri)) {
        throw new Error("MONGODB_TEST_URI must target the devtrack_test database.");
      }

      await connectDB(testDatabaseUri);
      await Promise.all([Issue.deleteMany({}), User.deleteMany({})]);
    });

    after(async () => {
      if (mongoose.connection.readyState !== 0) {
        await Promise.all([Issue.deleteMany({}), User.deleteMany({})]);
        await mongoose.disconnect();
      }
    });

    async function createUser(name) {
      return User.create({
        name,
        email: `${name.toLowerCase()}-${Date.now()}@example.com`,
        passwordHash: "test-password-hash",
      });
    }

    function tokenFor(user) {
      return jwt.sign({}, process.env.JWT_SECRET, { subject: user.id });
    }

    it("creates, reads, updates, lists, and deletes an owned issue", async () => {
      const user = await createUser("IssueOwner");
      const token = tokenFor(user);
      const created = await request(app)
        .post("/api/issues")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Fix login", assignee: "A developer" });

      assert.equal(created.status, 201);
      assert.equal(created.body.issue.status, "To Do");
      assert.equal(created.body.issue.priority, "Medium");
      assert.equal(created.body.issue.assignee, "A developer");

      const read = await request(app)
        .get(`/api/issues/${created.body.issue.id}`)
        .set("Authorization", `Bearer ${token}`);
      assert.equal(read.status, 200);
      assert.equal(read.body.issue.title, "Fix login");

      const updated = await request(app)
        .put(`/api/issues/${created.body.issue.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ status: "Done", priority: "High" });
      assert.equal(updated.status, 200);
      assert.equal(updated.body.issue.status, "Done");
      assert.equal(updated.body.issue.priority, "High");

      const listed = await request(app)
        .get("/api/issues")
        .set("Authorization", `Bearer ${token}`);
      assert.equal(listed.status, 200);
      assert.equal(listed.body.issues.length, 1);

      const deleted = await request(app)
        .delete(`/api/issues/${created.body.issue.id}`)
        .set("Authorization", `Bearer ${token}`);
      assert.equal(deleted.status, 204);
    });

    it("does not allow another user to read, update, or delete an issue", async () => {
      const owner = await createUser("Owner");
      const otherUser = await createUser("Other");
      const issue = await Issue.create({ title: "Private issue", owner: owner.id });
      const otherToken = tokenFor(otherUser);

      const read = await request(app)
        .get(`/api/issues/${issue.id}`)
        .set("Authorization", `Bearer ${otherToken}`);
      const update = await request(app)
        .put(`/api/issues/${issue.id}`)
        .set("Authorization", `Bearer ${otherToken}`)
        .send({ title: "Changed" });
      const deletion = await request(app)
        .delete(`/api/issues/${issue.id}`)
        .set("Authorization", `Bearer ${otherToken}`);
      const list = await request(app)
        .get("/api/issues")
        .set("Authorization", `Bearer ${otherToken}`);

      assert.equal(read.status, 404);
      assert.equal(update.status, 404);
      assert.equal(deletion.status, 404);
      assert.equal(list.status, 200);
      assert.equal(list.body.issues.length, 0);
      assert.equal(await Issue.countDocuments({ _id: issue.id }), 1);
    });

    it("rejects invalid status, priority, and unsupported fields", async () => {
      const token = tokenFor(await createUser("Validator"));
      const created = await request(app)
        .post("/api/issues")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Valid issue" });
      const unsupportedStatus = await request(app)
        .post("/api/issues")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Valid title", status: "Blocked" });
      const invalidPriority = await request(app)
        .post("/api/issues")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Valid title", priority: "Critical" });
      const oldStatus = await request(app)
        .post("/api/issues")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Valid title", status: "Resolved" });
      const missingTitle = await request(app)
        .post("/api/issues")
        .set("Authorization", `Bearer ${token}`)
        .send({ description: "A title is required." });
      const massAssignment = await request(app)
        .post("/api/issues")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Valid title", owner: "507f1f77bcf86cd799439012" });
      const ownerUpdate = await request(app)
        .put(`/api/issues/${created.body.issue.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ owner: "507f1f77bcf86cd799439012" });

      assert.equal(unsupportedStatus.status, 400);
      assert.equal(invalidPriority.status, 400);
      assert.equal(oldStatus.status, 400);
      assert.equal(missingTitle.status, 400);
      assert.equal(massAssignment.status, 400);
      assert.equal(ownerUpdate.status, 400);
    });

    it("rejects malformed IDs and blank titles", async () => {
      const token = tokenFor(await createUser("Malformed"));
      const invalidId = await request(app)
        .get("/api/issues/not-an-id")
        .set("Authorization", `Bearer ${token}`);
      const invalidUpdateId = await request(app)
        .put("/api/issues/not-an-id")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Updated" });
      const invalidDeleteId = await request(app)
        .delete("/api/issues/not-an-id")
        .set("Authorization", `Bearer ${token}`);
      const invalidTitle = await request(app)
        .post("/api/issues")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "  " });

      assert.equal(invalidId.status, 400);
      assert.equal(invalidUpdateId.status, 400);
      assert.equal(invalidDeleteId.status, 400);
      assert.equal(invalidTitle.status, 400);
    });

    it("returns 404 for a valid but nonexistent issue ID", async () => {
      const token = tokenFor(await createUser("Missing"));
      const missingId = new mongoose.Types.ObjectId().toString();

      const read = await request(app)
        .get(`/api/issues/${missingId}`)
        .set("Authorization", `Bearer ${token}`);
      const update = await request(app)
        .put(`/api/issues/${missingId}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Still missing" });
      const deletion = await request(app)
        .delete(`/api/issues/${missingId}`)
        .set("Authorization", `Bearer ${token}`);

      assert.equal(read.status, 404);
      assert.equal(update.status, 404);
      assert.equal(deletion.status, 404);
    });

    it("rejects a token after its user account has been deleted", async () => {
      const deletedUser = await createUser("Deleted");
      const token = tokenFor(deletedUser);
      await User.deleteOne({ _id: deletedUser.id });

      const response = await request(app)
        .get("/api/issues")
        .set("Authorization", `Bearer ${token}`);

      assert.equal(response.status, 401);
    });
  }
);

it("rejects unauthenticated issue access", async () => {
  const unauthenticated = await request(app).get("/api/issues");

  assert.equal(unauthenticated.status, 401);
});
