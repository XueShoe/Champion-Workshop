import { prisma } from "./lib/prisma.js";

// Turn string into a number, invalid returns null
export function getId(text) {
  const id = Number(text);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
    return null;
  }
  return id;
}

// Add to query to also get champion's abilities
export const withAbilities = {
  abilities: { orderBy: { slot: "asc" } },
};

// Checks champion slot is not taken unless editing
export async function slotIsTaken(championId, slot, ignoreId) {
  const found = await prisma.ability.findUnique({
    where: { championId_slot: { championId, slot } },
  });

  if (found === null) {
    return false;
  }
  return found.id !== ignoreId;
}