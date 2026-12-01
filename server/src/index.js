import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "./lib/prisma.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Temporary route to confirm it works
app.get("/health", async (req, res) => {
  const champions = await prisma.champion.count();
  res.json({ status: "ok", champions });
});

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});