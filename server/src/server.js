require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const { isJwtSecretConfigured } = require("./config/security");

const port = process.env.PORT || 5000;

async function startServer() {
  if (!isJwtSecretConfigured(process.env.JWT_SECRET)) {
    throw new Error("JWT_SECRET must be a private random value of at least 32 characters; replace the example value.");
  }

  await connectDB(process.env.MONGODB_URI);
  app.listen(port, () => {
    console.log(`DevTrack API listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error(`Unable to start DevTrack API: ${error.message}`);
  process.exitCode = 1;
});
