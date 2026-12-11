const exampleSecret = "replace-this-with-a-long-random-secret";

function isJwtSecretConfigured(secret) {
  return typeof secret === "string" && secret.length >= 32 && secret !== exampleSecret;
}

module.exports = { isJwtSecretConfigured };
