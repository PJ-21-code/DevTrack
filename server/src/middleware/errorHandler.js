function notFound(request, response) {
  response.status(404).json({ message: "Route not found." });
}

function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  const status = error.status || 500;
  if (status >= 500) {
    console.error("Request failed:", error.name);
  }

  response.status(status).json({
    message: status >= 500 ? "An unexpected error occurred." : error.message,
  });
}

module.exports = { errorHandler, notFound };
