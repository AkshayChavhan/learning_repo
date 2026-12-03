// src/index.js
import express from "express";

const app = express();
app.use(express.json());

app.get("/api/hello", (req, res) => res.json({ message: "hello" }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
