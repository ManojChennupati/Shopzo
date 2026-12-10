import express from "express";
import rateLimit from "express-rate-limit";
import { register, login, getProfile, updateProfile, googleAuth } from "../controllers/authController.js";
import { authenticate } from "../Middlewares/authMiddleware.js";

export const authRoute = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { message: "Too many attempts, please try again later" },
    standardHeaders: true,
    legacyHeaders: false,
    // Skip failed requests (don't count them against rate limit)
    skipFailedRequests: false,
    // Trust proxy headers for accurate IP detection
    trustProxy: true,
});

authRoute.post("/register", authLimiter, register);
authRoute.post("/login", authLimiter, login);
authRoute.post("/google", authLimiter, googleAuth);
authRoute.get("/profile", authenticate, getProfile);
authRoute.put("/profile", authenticate, updateProfile);
