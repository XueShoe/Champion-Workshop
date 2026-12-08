import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "./lib/prisma.js";
import championRoutes from "./routes/champions.js";
import abilityRoutes from "./routes/abilities.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Test that the server and database are working
app.get("/health", async (req, res) => {
  const champions = await prisma.champion.count();
  res.json({ status: "ok", champions: champions });
});

app.use("/champions", championRoutes);
app.use("/abilities", abilityRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "The route could not be found: " + req.method + " " + req.originalUrl });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "The request body is not a valid JSON" });
  }

  console.log(err);
  res.status(500).json({ error: "Something went wrong on server" });
});

app.listen(PORT, () => {
  console.log("Running at http://localhost:" + PORT);
});