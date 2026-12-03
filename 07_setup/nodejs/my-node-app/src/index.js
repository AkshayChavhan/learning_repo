// src/index.js
import express from "express";
import cors from "cors";

const app = express();

// CORS: only these browser origins may call the API (comma-separated in .env)
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173").split(",");
app.use(cors({ origin: allowedOrigins }));

app.use(express.json());

app.get("/api/hello", (req, res) => res.json({ message: "hello" }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
