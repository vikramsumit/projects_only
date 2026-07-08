import { Router } from "express";
import {
  changePassword,
  login,
  me,
  register,
  updateProfile,
} from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  changePasswordValidator,
  loginValidator,
  registerValidator,
  updateProfileValidator,
} from "../validators/authValidators.js";

const router = Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Create a new DevForge account.
 *     tags: [Authentication]
 */
router.post("/register", registerValidator, validateRequest, register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Sign in with email and password.
 *     tags: [Authentication]
 */
router.post("/login", loginValidator, validateRequest, login);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Return the authenticated user.
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 */
router.get("/me", authenticate, me);

router.patch(
  "/profile",
  authenticate,
  updateProfileValidator,
  validateRequest,
  updateProfile,
);
router.patch(
  "/change-password",
  authenticate,
  changePasswordValidator,
  validateRequest,
  changePassword,
);

export default router;
