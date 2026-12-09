import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";
import enquiriesRouter from "./routes/enquiries.js";

dotenv.config();

const app = express();

const allowedOrigins = [
  "https://jcmgreenvalley.com",
  "https://www.jcmgreenvalley.com",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// Database connection check
app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", database: "disconnected", message: err.message });
  }
});

app.use("/api/enquiries", enquiriesRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`JCM Green Valley API running on port ${PORT}`);
});