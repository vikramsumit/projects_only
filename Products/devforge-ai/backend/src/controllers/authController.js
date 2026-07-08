import httpStatus from "http-status";
import {
  changeUserPassword,
  loginUser,
  registerUser,
  updateUserProfile,
} from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body);
  res.status(httpStatus.CREATED).json({ success: true, data: result });
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  res.json({ success: true, data: result });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toJSON() } });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(req.user, req.body);
  res.json({ success: true, data: { user } });
});

export const changePassword = asyncHandler(async (req, res) => {
  await changeUserPassword(req.user.id, req.body);
  res.json({ success: true, message: "Password updated successfully." });
});
