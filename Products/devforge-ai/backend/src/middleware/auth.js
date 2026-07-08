import httpStatus from "http-status";
import { User } from "../models/User.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyAuthToken } from "../utils/jwt.js";

export const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "Authentication token is required.",
    );
  }

  const payload = verifyAuthToken(token);
  const user = await User.findById(payload.sub);

  if (!user || user.status !== "active") {
    throw new ApiError(httpStatus.UNAUTHORIZED, "User account is not active.");
  }

  req.user = user;
  next();
});

export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      next(
        new ApiError(
          httpStatus.FORBIDDEN,
          "You do not have permission to perform this action.",
        ),
      );
      return;
    }

    next();
  };
