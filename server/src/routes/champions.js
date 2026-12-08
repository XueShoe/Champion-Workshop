import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { ROLES } from "../constants.js";
import { getId, withAbilities, slotIsTaken } from "../helpers.js";
import { validateChampion, validateAbility } from "../validate.js";

const router = Router();

// To get all champions
router.get("/", async (req, res) => {
  const { role, search } = req.query;
  const where = {};

  // Filter by role
  if (typeof role === "string" && role.trim() !== "") {
    const match = ROLES.find((r) => r.toLowerCase() === role.trim().toLowerCase());
    if (!match) {
      return res.status(400).json({ error: "The role must be one of the following: " + ROLES.join(", ") });
    }
    where.role = match;
  }

  // Filter by name and title
  if (typeof search === "string" && search.trim() !== "") {
    const text = search.trim().slice(0, 100);
    where.OR = [
      { name: { contains: text, mode: "insensitive" } },
      { title: { contains: text, mode: "insensitive" } },
    ];
  }

  const champions = await prisma.champion.findMany({
    where: where,
    orderBy: { name: "asc" },
    select: { id: true, name: true, title: true, role: true, splashArtUrl: true },
  });

  res.json(champions);
});

// Get one champion with its abilities
router.get("/:id", async (req, res) => {
  const id = getId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "The id in the URL must be a positive whole number" });
  }

  const champion = await prisma.champion.findUnique({
    where: { id: id },
    include: withAbilities,
  });
  if (!champion) {
    return res.status(404).json({ error: "The champion with id " + id + " was not found" });
  }

  res.json(champion);
});

// Create a champion, optionally with abilities
router.post("/", async (req, res) => {
  const { errors, data, abilities } = validateChampion(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: "The validation failed", details: errors });
  }

  if (abilities.length > 0) {
    data.abilities = { create: abilities };
  }

  const champion = await prisma.champion.create({
    data: data,
    include: withAbilities,
  });

  res.status(201).json(champion);
});

// Update a champion
router.put("/:id", async (req, res) => {
  const id = getId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "The id in the URL must be a positive whole number" });
  }

  const existing = await prisma.champion.findUnique({ where: { id: id } });
  if (!existing) {
    return res.status(404).json({ error: "The champion with id " + id + " was not found" });
  }

  const { errors, data } = validateChampion(req.body, false);
  if (errors.length > 0) {
    return res.status(400).json({ error: "The validation failed", details: errors });
  }

  const champion = await prisma.champion.update({
    where: { id: id },
    data: data,
    include: withAbilities,
  });

  res.json(champion);
});

// Delete a champions and their abilities
router.delete("/:id", async (req, res) => {
  const id = getId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "The id in the URL must be a positive whole number" });
  }

  const existing = await prisma.champion.findUnique({ where: { id: id } });
  if (!existing) {
    return res.status(404).json({ error: "The champion with id " + id + " was not found" });
  }

  await prisma.champion.delete({ where: { id: id } });

  res.status(204).send();
});

// Create only a champion ability
router.post("/:id/abilities", async (req, res) => {
  const championId = getId(req.params.id);
  if (!championId) {
    return res.status(400).json({ error: "The id in the URL must be a positive whole number" });
  }

  const champion = await prisma.champion.findUnique({ where: { id: championId } });
  if (!champion) {
    return res.status(404).json({ error: "The champion with id " + championId + " was not found" });
  }

  const { errors, data } = validateAbility(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: "The validation failed", details: errors });
  }

  if (await slotIsTaken(championId, data.slot)) {
    return res.status(409).json({
      error: "This champion already has a " + data.slot + " ability. Please edit or delete it instead.",
    });
  }

  data.championId = championId;
  const ability = await prisma.ability.create({ data: data });

  res.status(201).json(ability);
});

export default router;