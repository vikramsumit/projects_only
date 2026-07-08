import { connectDatabase } from "../config/database.js";
import { User } from "../models/User.js";

const users = [
  {
    name: "Avery Stone",
    email: "owner@devforge.ai",
    password: "Password123",
    role: "owner",
  },
  {
    name: "Mira Chen",
    email: "manager@devforge.ai",
    password: "Password123",
    role: "manager",
  },
  {
    name: "Dev User",
    email: "developer@devforge.ai",
    password: "Password123",
    role: "developer",
  },
];

const seed = async () => {
  await connectDatabase();
  await User.deleteMany({ email: { $in: users.map((user) => user.email) } });
  await Promise.all(users.map((user) => User.create(user)));
  console.log(
    "Seeded DevForge users. Password for all demo accounts: Password123",
  );
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
