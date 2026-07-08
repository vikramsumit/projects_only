import { body } from "express-validator";

const PUBLIC_REGISTRATION_ROLES = ["manager", "developer", "viewer"];

const passwordRule = body("password")
  .isLength({ min: 8 })
  .withMessage("Password must be at least 8 characters long.")
  .matches(/[A-Z]/)
  .withMessage("Password must include at least one uppercase letter.")
  .matches(/[a-z]/)
  .withMessage("Password must include at least one lowercase letter.")
  .matches(/[0-9]/)
  .withMessage("Password must include at least one number.");

export const registerValidator = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be 2-80 characters."),
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email address is required.")
    .normalizeEmail(),
  passwordRule,
  body("role")
    .optional()
    .isIn(PUBLIC_REGISTRATION_ROLES)
    .withMessage("Invalid role."),
];

export const loginValidator = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email address is required.")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required."),
];

export const updateProfileValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be 2-80 characters."),
  body("preferences.theme")
    .optional()
    .isIn(["light", "dark", "system"])
    .withMessage("Invalid theme preference."),
  body("preferences.emailNotifications")
    .optional()
    .isBoolean()
    .withMessage("Email notifications must be boolean."),
];

export const changePasswordValidator = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required."),
  passwordRule,
];
