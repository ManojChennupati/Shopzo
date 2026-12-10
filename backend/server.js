
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { authRoute } from "./Routes/authRoutes.js";
import productRoutes from "./Routes/productRoutes.js";
import cartRoutes from "./Routes/cartRoutes.js";
import orderRoutes from "./Routes/orderRoutes.js";
import reviewRoutes from "./Routes/reviewRoutes.js";
import { adminRoute } from "./Routes/adminRoutes.js";

const app = express();

// Trust proxy - required for rate limiting behind Render/Heroku/nginx proxies
app.set('trust proxy', 1);

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "http://localhost:4173",
  "http://localhost:8080",
  "https://shopzo-psi.vercel.app",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    console.log("CORS blocked origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

app.use("/auth", authRoute);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);
app.use("/reviews", reviewRoutes);
app.use("/admin", adminRoute);

async function connectDBandStartServer() {
  try {
    // Use MongoDB Atlas or local MongoDB
    const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/shopzo";
    await mongoose.connect(MONGO_URI);
    console.log("DB is connected");

    const PORT = process.env.PORT || 8080;
    app.listen(PORT, () =>
      console.log(`Server listening on port ${PORT}`)
    );
  } catch (err) {
    console.error("Error in DB connection", err);
  }
}

connectDBandStartServer();
