const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { after, test } = require("node:test");
const request = require("supertest");
const app = require("../src/app");

const server = app.listen(0);

after(() => {
  server.close();
});

test("GET /api/health reports that the API is healthy", async () => {
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("serves Swagger UI and the OpenAPI document", async () => {
  const uiResponse = await request(app).get("/api-docs/");
  assert.equal(uiResponse.status, 200);
  assert.match(uiResponse.text, /DevTrack API Documentation/);

  const specResponse = await request(app).get("/api-docs.json");
  assert.equal(specResponse.status, 200);
  assert.equal(specResponse.body.openapi, "3.0.3");
  assert.equal(specResponse.body.components.securitySchemes.bearerAuth.type, "http");
  assert.ok(specResponse.body.paths["/api/auth/register"]);
  assert.ok(specResponse.body.paths["/api/issues"]);
  assert.ok(specResponse.body.paths["/api/issues/{id}"]);
});

const clientIndex = path.resolve(__dirname, "../../client/dist/index.html");
if (fs.existsSync(clientIndex)) {
  test("serves the built client for a page request", async () => {
    const response = await request(app).get("/");

    assert.equal(response.status, 200);
    assert.match(response.text, /<div id="root">/);

    const missingAsset = await request(app).get("/assets/missing-file.js");
    assert.equal(missingAsset.status, 404);
    assert.doesNotMatch(missingAsset.text, /<div id="root">/);
  });
}
