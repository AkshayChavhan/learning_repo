// backend/src/index.js
import express from "express";
import cors from "cors";

const app = express();

// Dev: the Vite proxy makes calls same-origin, so CORS isn't used.
// Prod: frontend on another domain → only allow the origins listed here.
app.use(cors({
  origin: ["http://localhost:5173", "https://myapp.com"],
}));
app.use(express.json());

app.get("/api/hello", (req, res) => res.json({ message: "hello from backend" }));

app.listen(4000, () => console.log("API on http://localhost:4000"));
