const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const authRoutes = require("./routes/auth");
const issueRoutes = require("./routes/issues");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const app = express();

app.use(express.json());

app.get("/api/health", (request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/issues", issueRoutes);

const clientBuildPath = path.resolve(__dirname, "../../client/dist");
if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
  app.get("*", (request, response, next) => {
    if (request.path.startsWith("/api") || path.extname(request.path)) {
      return next();
    }
    return response.sendFile(path.join(clientBuildPath, "index.html"));
  });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
