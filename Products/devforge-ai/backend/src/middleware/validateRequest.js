import { validationResult } from "express-validator";
import httpStatus from "http-status";
import { ApiError } from "../utils/apiError.js";

export const validateRequest = (req, _res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    next();
    return;
  }

  const details = result.array().map((error) => ({
    field: error.path,
    message: error.msg,
  }));

  next(new ApiError(httpStatus.BAD_REQUEST, "Validation failed.", details));
};
