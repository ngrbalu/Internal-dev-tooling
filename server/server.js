import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

let results = [];

app.post("/api/lint", (req, res) => {
  results.unshift(req.body);
  res.json({ status: "received" });
});

app.get("/api/runs", (req, res) => {
  res.json(results.slice(0, 50));
});

app.listen(4000, () => console.log("✅ Server running on port 4000"));
