const express = require("express");
const mongoose = require("mongoose");
const Issue = require("../models/Issue");
const asyncHandler = require("../middleware/asyncHandler");
const requireAuth = require("../middleware/auth");

const router = express.Router();
const allowedFields = new Set(["title", "description", "assignee", "priority", "status"]);
const priorities = new Set(["Low", "Medium", "High", "Critical"]);
const statuses = new Set(["Open", "In Progress", "Resolved"]);

function validateIssueInput(body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Issue data must be an object." };
  }

  const keys = Object.keys(body);
  if (keys.some((key) => !allowedFields.has(key))) {
    return { error: "Issue contains an unsupported field." };
  }
  if (!partial && !Object.hasOwn(body, "title")) {
    return { error: "Title is required." };
  }
  if (partial && keys.length === 0) {
    return { error: "Provide at least one issue field to update." };
  }

  const values = {};
  for (const field of keys) {
    const value = body[field];
    if (field === "priority") {
      if (!priorities.has(value)) {
        return { error: "Priority must be Low, Medium, High, or Critical." };
      }
      values[field] = value;
      continue;
    }
    if (field === "status") {
      if (!statuses.has(value)) {
        return { error: "Status must be Open, In Progress, or Resolved." };
      }
      values[field] = value;
      continue;
    }
    if (typeof value !== "string") {
      return { error: `${field} must be text.` };
    }

    const trimmed = value.trim();
    const limit = field === "title" ? 120 : field === "description" ? 2000 : 80;
    if ((field === "title" && !trimmed) || trimmed.length > limit) {
      return {
        error: field === "title" ? "Title is required." : `${field} must be ${limit} characters or fewer.`,
      };
    }
    values[field] = trimmed;
  }

  return { values };
}

function serializeIssue(issue) {
  return {
    id: issue.id,
    title: issue.title,
    description: issue.description,
    assignee: issue.assignee,
    priority: issue.priority,
    status: issue.status,
    createdAt: issue.createdAt,
    updatedAt: issue.updatedAt,
  };
}

function invalidId(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    response.status(400).json({ message: "Invalid issue ID." });
    return true;
  }
  return false;
}

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (request, response) => {
    const issues = await Issue.find({ owner: request.userId }).sort({ updatedAt: -1 });
    return response.status(200).json({ issues: issues.map(serializeIssue) });
  })
);

router.post(
  "/",
  asyncHandler(async (request, response) => {
    const { values, error } = validateIssueInput(request.body);
    if (error) {
      return response.status(400).json({ message: error });
    }

    const issue = await Issue.create({ ...values, owner: request.userId });
    return response.status(201).json({ issue: serializeIssue(issue) });
  })
);

router.get(
  "/:id",
  asyncHandler(async (request, response) => {
    if (invalidId(request, response)) {
      return;
    }

    const issue = await Issue.findOne({ _id: request.params.id, owner: request.userId });
    if (!issue) {
      return response.status(404).json({ message: "Issue not found." });
    }
    return response.status(200).json({ issue: serializeIssue(issue) });
  })
);

router.put(
  "/:id",
  asyncHandler(async (request, response) => {
    if (invalidId(request, response)) {
      return;
    }

    const { values, error } = validateIssueInput(request.body, true);
    if (error) {
      return response.status(400).json({ message: error });
    }

    const issue = await Issue.findOneAndUpdate(
      { _id: request.params.id, owner: request.userId },
      values,
      { new: true, runValidators: true }
    );
    if (!issue) {
      return response.status(404).json({ message: "Issue not found." });
    }
    return response.status(200).json({ issue: serializeIssue(issue) });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (request, response) => {
    if (invalidId(request, response)) {
      return;
    }

    const issue = await Issue.findOneAndDelete({
      _id: request.params.id,
      owner: request.userId,
    });
    if (!issue) {
      return response.status(404).json({ message: "Issue not found." });
    }
    return response.status(204).end();
  })
);

module.exports = router;
