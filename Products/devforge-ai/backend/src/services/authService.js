import httpStatus from "http-status";
import { User } from "../models/User.js";
import { ApiError } from "../utils/apiError.js";
import { signAuthToken } from "../utils/jwt.js";

const publicUser = (user) => user.toJSON();
const publicRegistrationRoles = ["manager", "developer", "viewer"];

export const registerUser = async ({
  name,
  email,
  password,
  role = "developer",
}) => {
  const safeRole = publicRegistrationRoles.includes(role) ? role : "developer";
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "An account with this email already exists.",
    );
  }

  const user = await User.create({ name, email, password, role: safeRole });
  const token = signAuthToken(user);

  return { user: publicUser(user), token };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Invalid email or password.");
  }

  if (user.status !== "active") {
    throw new ApiError(httpStatus.FORBIDDEN, "This account is not active.");
  }

  user.lastLoginAt = new Date();
  await user.save();

  return { user: publicUser(user), token: signAuthToken(user) };
};

export const updateUserProfile = async (user, payload) => {
  if (payload.name) {
    user.name = payload.name;
  }

  if (payload.preferences) {
    user.preferences = {
      ...user.preferences.toObject(),
      ...payload.preferences,
    };
  }

  await user.save();
  return publicUser(user);
};

export const changeUserPassword = async (
  userId,
  { currentPassword, password },
) => {
  const user = await User.findById(userId).select("+password");

  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Current password is incorrect.",
    );
  }

  user.password = password;
  await user.save();
};
