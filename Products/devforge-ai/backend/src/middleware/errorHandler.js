import httpStatus from "http-status";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

export const notFoundHandler = (req, _res, next) => {
  next(
    new ApiError(httpStatus.NOT_FOUND, `Route not found: ${req.originalUrl}`),
  );
};

export const errorHandler = (error, _req, res, _next) => {
  const statusCode = error.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
  const response = {
    success: false,
    message: error.message || "Internal server error.",
    details: error.details || [],
  };

  if (env.nodeEnv !== "production") {
    response.stack = error.stack;
  }

  res.status(statusCode).json(response);
};
