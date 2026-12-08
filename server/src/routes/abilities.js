import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { getId, slotIsTaken } from "../helpers.js";
import { validateAbility } from "../validate.js";

const router = Router();

// Update a champion ability
router.put("/:id", async (req, res) => {
  const id = getId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "The id in the URL must be a positive whole number" });
  }

  const existing = await prisma.ability.findUnique({ where: { id: id } });
  if (!existing) {
    return res.status(404).json({ error: "The ability with id " + id + " was not found" });
  }

  const { errors, data } = validateAbility(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: "The validation failed", details: errors });
  }

  if (data.slot !== existing.slot) {
    if (await slotIsTaken(existing.championId, data.slot, id)) {
      return res.status(409).json({
        error: "This champion already has a " + data.slot + " ability. Please edit or delete it instead.",
      });
    }
  }

  const ability = await prisma.ability.update({
    where: { id: id },
    data: data,
  });

  res.json(ability);
});

// Delete a champion ability
router.delete("/:id", async (req, res) => {
  const id = getId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "The id in the URL must be a positive whole number" });
  }

  const existing = await prisma.ability.findUnique({ where: { id: id } });
  if (!existing) {
    return res.status(404).json({ error: "The ability with id " + id + " was not found" });
  }

  await prisma.ability.delete({ where: { id: id } });

  res.status(204).send();
});

export default router;