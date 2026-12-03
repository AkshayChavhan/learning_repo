// backend/src/index.js
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());           // allows direct calls from other origins (e.g. production frontend)
app.use(express.json());

app.get("/api/hello", (req, res) => res.json({ message: "hello from backend" }));

app.listen(4000, () => console.log("API on http://localhost:4000"));
