const swaggerJsdoc = require("swagger-jsdoc");

const swaggerOptions = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "DevTrack API",
      version: "1.0.0",
      description: "REST API for authentication and private issue management.",
    },
    servers: [
      {
        url: "/",
        description: "Current server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        Error: {
          type: "object",
          properties: {
            message: { type: "string", example: "Route not found." },
          },
          required: ["message"],
        },
        User: {
          type: "object",
          properties: {
            id: { type: "string", example: "507f1f77bcf86cd799439011" },
            name: { type: "string", minLength: 1, maxLength: 80, example: "Ada Lovelace" },
            email: { type: "string", format: "email", maxLength: 254, example: "ada@example.com" },
          },
          required: ["id", "name", "email"],
        },
        RegisterRequest: {
          type: "object",
          properties: {
            name: { type: "string", minLength: 1, maxLength: 80, example: "Ada Lovelace" },
            email: { type: "string", format: "email", maxLength: 254, example: "ada@example.com" },
            password: { type: "string", minLength: 8, format: "password", example: "example-password" },
          },
          required: ["name", "email", "password"],
        },
        LoginRequest: {
          type: "object",
          properties: {
            email: { type: "string", format: "email", maxLength: 254, example: "ada@example.com" },
            password: { type: "string", minLength: 8, format: "password", example: "example-password" },
          },
          required: ["email", "password"],
        },
        AuthResponse: {
          type: "object",
          properties: {
            token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
            user: { $ref: "#/components/schemas/User" },
          },
          required: ["token", "user"],
        },
        IssueInput: {
          type: "object",
          properties: {
            title: { type: "string", minLength: 1, maxLength: 120, example: "Fix login timeout" },
            description: { type: "string", maxLength: 2000, example: "Session expires before sign-in completes." },
            assignee: { type: "string", maxLength: 80, example: "Alex" },
            priority: { type: "string", enum: ["Low", "Medium", "High"], example: "High" },
            status: { type: "string", enum: ["To Do", "In Progress", "Done"], example: "To Do" },
          },
        },
        IssueCreateInput: {
          allOf: [
            { $ref: "#/components/schemas/IssueInput" },
            { type: "object", required: ["title"] },
          ],
        },
        IssueUpdateInput: {
          type: "object",
          minProperties: 1,
          properties: {
            title: { type: "string", minLength: 1, maxLength: 120, example: "Fix login timeout" },
            description: { type: "string", maxLength: 2000, example: "Session expires before sign-in completes." },
            assignee: { type: "string", maxLength: 80, example: "Alex" },
            priority: { type: "string", enum: ["Low", "Medium", "High"], example: "Medium" },
            status: { type: "string", enum: ["To Do", "In Progress", "Done"], example: "Done" },
          },
        },
        Issue: {
          type: "object",
          properties: {
            id: { type: "string", example: "507f1f77bcf86cd799439012" },
            title: { type: "string", example: "Fix login timeout" },
            description: { type: "string", example: "Session expires before sign-in completes." },
            assignee: { type: "string", example: "Alex" },
            priority: { type: "string", enum: ["Low", "Medium", "High"], example: "High" },
            status: { type: "string", enum: ["To Do", "In Progress", "Done"], example: "To Do" },
            createdAt: { type: "string", format: "date-time", example: "2026-12-11T18:11:17.827Z" },
            updatedAt: { type: "string", format: "date-time", example: "2026-12-11T18:11:17.827Z" },
          },
          required: ["id", "title", "description", "assignee", "priority", "status", "createdAt", "updatedAt"],
        },
        IssueResponse: {
          type: "object",
          properties: { issue: { $ref: "#/components/schemas/Issue" } },
          required: ["issue"],
        },
        IssueListResponse: {
          type: "object",
          properties: {
            issues: {
              type: "array",
              items: { $ref: "#/components/schemas/Issue" },
            },
          },
          required: ["issues"],
        },
      },
      responses: {
        Unauthorized: {
          description: "Missing, malformed, expired, or unrecognized credentials.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Error" },
              example: { message: "Authentication required." },
            },
          },
        },
        ValidationError: {
          description: "The request body or path parameter failed validation.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Error" },
              example: { message: "Title is required." },
            },
          },
        },
      },
    },
    tags: [
      { name: "Authentication", description: "Register, sign in, and restore the current user." },
      { name: "Issues", description: "Create and manage issues owned by the signed-in user." },
      { name: "Health", description: "API availability checks." },
    ],
    paths: {
      "/api/health": {
        get: {
          tags: ["Health"],
          summary: "Check API availability",
          responses: {
            200: {
              description: "The API is available.",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: { status: { type: "string", enum: ["ok"], example: "ok" } },
                    required: ["status"],
                  },
                },
              },
            },
          },
        },
      },
      "/api/auth/register": {
        post: {
          tags: ["Authentication"],
          summary: "Register a user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RegisterRequest" },
                example: { name: "Ada Lovelace", email: "ada@example.com", password: "example-password" },
              },
            },
          },
          responses: {
            201: {
              description: "User registered and authenticated.",
              content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } },
            },
            400: { $ref: "#/components/responses/ValidationError" },
            409: {
              description: "An account with the email already exists.",
              content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: { message: "An account with this email already exists." } } },
            },
            500: {
              description: "Unexpected server error.",
              content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: { message: "An unexpected error occurred." } } },
            },
          },
        },
      },
      "/api/auth/login": {
        post: {
          tags: ["Authentication"],
          summary: "Sign in",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginRequest" },
                example: { email: "ada@example.com", password: "example-password" },
              },
            },
          },
          responses: {
            200: {
              description: "User authenticated.",
              content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } },
            },
            400: { $ref: "#/components/responses/ValidationError" },
            401: {
              description: "Email or password is incorrect.",
              content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: { message: "Email or password is incorrect." } } },
            },
            500: {
              description: "Unexpected server error.",
              content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
            },
          },
        },
      },
      "/api/auth/me": {
        get: {
          tags: ["Authentication"],
          summary: "Get the current user",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Current user's safe profile.",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: { user: { $ref: "#/components/schemas/User" } },
                    required: ["user"],
                  },
                },
              },
            },
            401: { $ref: "#/components/responses/Unauthorized" },
          },
        },
      },
      "/api/issues": {
        get: {
          tags: ["Issues"],
          summary: "List owned issues",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "The signed-in user's issues, sorted by most recently updated.", content: { "application/json": { schema: { $ref: "#/components/schemas/IssueListResponse" } } } },
            401: { $ref: "#/components/responses/Unauthorized" },
          },
        },
        post: {
          tags: ["Issues"],
          summary: "Create an issue",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/IssueCreateInput" },
                example: { title: "Fix login timeout", description: "Session expires before sign-in completes.", assignee: "Alex", priority: "High", status: "To Do" },
              },
            },
          },
          responses: {
            201: { description: "Issue created.", content: { "application/json": { schema: { $ref: "#/components/schemas/IssueResponse" } } } },
            400: { $ref: "#/components/responses/ValidationError" },
            401: { $ref: "#/components/responses/Unauthorized" },
            500: { description: "Unexpected server error.", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/issues/{id}": {
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB ObjectId of the issue.",
            schema: { type: "string", pattern: "^[a-fA-F0-9]{24}$", example: "507f1f77bcf86cd799439012" },
          },
        ],
        get: {
          tags: ["Issues"],
          summary: "Get an owned issue",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "Issue found.", content: { "application/json": { schema: { $ref: "#/components/schemas/IssueResponse" } } } },
            400: { $ref: "#/components/responses/ValidationError" },
            401: { $ref: "#/components/responses/Unauthorized" },
            404: { description: "Issue does not exist or is not owned by the signed-in user.", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: { message: "Issue not found." } } } },
          },
        },
        put: {
          tags: ["Issues"],
          summary: "Update an owned issue",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/IssueUpdateInput" },
                example: { status: "Done", priority: "Medium" },
              },
            },
          },
          responses: {
            200: { description: "Issue updated.", content: { "application/json": { schema: { $ref: "#/components/schemas/IssueResponse" } } } },
            400: { $ref: "#/components/responses/ValidationError" },
            401: { $ref: "#/components/responses/Unauthorized" },
            404: { description: "Issue does not exist or is not owned by the signed-in user.", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: { message: "Issue not found." } } } },
          },
        },
        delete: {
          tags: ["Issues"],
          summary: "Delete an owned issue",
          security: [{ bearerAuth: [] }],
          responses: {
            204: { description: "Issue deleted. No response body." },
            400: { $ref: "#/components/responses/ValidationError" },
            401: { $ref: "#/components/responses/Unauthorized" },
            404: { description: "Issue does not exist or is not owned by the signed-in user.", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: { message: "Issue not found." } } } },
          },
        },
      },
    },
  },
  apis: [],
};

module.exports = swaggerJsdoc(swaggerOptions);
