import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs"; // Use bcrypt for password hashing
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import dotenv from "dotenv";

dotenv.config(); 

const SECRET_KEY = "mysecretkey123";
if (!SECRET_KEY) {
  throw new Error("JWTSECRET is not defined in the environment variables.");
}

// Simulated Database User (Replace with actual DB call)

const fakeUserDB = [
  {
    username: "haier@381",
    passwordHash: bcrypt.hashSync("Nomanbutt@01", 10), 
    role: "admin", // Full access
  },
  {
    username: "Ittefaq Electric",
    passwordHash: bcrypt.hashSync("ittefaqelctronic@01", 10), 
    role: "user", // Limited access
  },
];


//  Login User with Secure Authentication
export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  // Find user in database
  const user = fakeUserDB.find(u => u.username === username);
  if (!user) {
    throw new ApiError(400, "Invalid username or password");
  }

  // Validate password
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(400, "Invalid username or password");
  }

  // Generate JWT Token with role
  const token = jwt.sign(
    { username: user.username, role: user.role }, 
    SECRET_KEY, 
    { expiresIn: "24h" }
  );

  // Set Secure Cookie
  res.cookie("authToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax",
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });

  res.status(200).json(new ApiResponse(200, { username, role: user.role }, "Login successful"));
});