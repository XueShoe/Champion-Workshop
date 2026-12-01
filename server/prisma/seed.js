import { prisma } from "../src/lib/prisma.js";

// Helper that helps format, stat(640, 102) becomes { base: 640, perLevel: 102 }, stat(335) becomes { base: 335 }
const stat = (base, perLevel) =>
  perLevel === undefined ? { base } : { base, perLevel };

// Fake Champion to seed
const champions = [
  {
    name: "Ivy",
    title: "Painter of Life",
    role: "Mage",
    lore: "Ivy likes to paint. She paints what she wants and what she paints comes to life. Her construct roams the land and sea for all of eternity.",
    splashArtUrl: "https://picsum.photos/seed/ilvane/1280/720",
    stats: {
      health: stat(570, 90),
      healthRegen: stat(6.5, 0.55),
      mana: stat(480, 40),
      manaRegen: stat(8, 0.8),
      armor: stat(21, 4.2),
      magicResist: stat(30, 1.3),
      moveSpeed: stat(335),
      attackDamage: stat(54, 3),
      attackSpeed: stat(0.658, 2.1),
      attackRange: stat(550),
      critDamage: stat(175),
      gameplayRadius: stat(65),
      attackWindup: stat(18),
      missileSpeed: stat(1600),
    },
    abilities: [
      {
        slot: "Passive",
        name: "Ink",
        description:
          "Every third ability hit leaves a mark on the ground which when stepped on grants Ivy bonus move speed.",
      },
      {
        slot: "Q",
        name: "Paint a Sword",
        description:
          "Ivy paints a line in a direction that damages enemies and briefly slowing them.",
        details: "CD 7s | Cost 55 | Range 900",
        scaling: "70 + 65% AP",
      },
      {
        slot: "W",
        name: "Paint a Shield",
        description:
          "Ivy paints a shield over an ally, shielding them for 3 seconds.",
        details: "CD 14s | Cost 70 | Range 650",
        scaling: "60 + 40% AP",
      },
      {
        slot: "E",
        name: "Paint a Trap",
        description:
          "Ivy paints a trap on the floor. Enemies standing in are damaged and rooted",
        details: "CD 12s | Cost 80 | Range 800 | Cast 0.5s",
        scaling: "90 + 70% AP",
      },
      {
        slot: "R",
        name: "Paint a Masterpiece",
        description:
          "After channeling, Ivy paints a vast map over an area, dealing heavy damage to every enemy inside and revealing them.",
        details: "CD 110s | Cost 100 | Range 1500 | Channel 1.5s",
        scaling: "200 + 90% AP",
      },
    ],
  },
  {
    name: "Brock",
    title: "The Anvil",
    role: "Tank",
    lore: "Brock is a rock with an Anvil. He wields the power of earth and scatters anything in his path.",
    splashArtUrl: "https://picsum.photos/seed/brokk/1280/720",
    stats: {
      health: stat(650, 109),
      healthRegen: stat(8.5, 0.85),
      mana: stat(280, 45),
      manaRegen: stat(7.5, 0.7),
      armor: stat(38, 4.8),
      magicResist: stat(32, 2.05),
      moveSpeed: stat(340),
      attackDamage: stat(62, 3.5),
      attackSpeed: stat(0.625, 2.5),
      attackRange: stat(175),
      critDamage: stat(175),
      gameplayRadius: stat(65),
      attackWindup: stat(22),
      // melee champion so no missileSpeed
    },
    abilities: [
      {
        slot: "Passive",
        name: "Bedrock",
        description:
          "After standing still for 2 seconds, Brock gains bonus armor and magic resistance until he moves.",
      },
      {
        slot: "Q",
        name: "Anvil Drop",
        description:
          "Brock slams his Anvil in front of him, damaging enemies and slowing them.",
        details: "CD 9s | Cost 45 | Range 450",
        scaling: "60 + 8% bonus Health",
      },
      {
        slot: "W",
        name: "Anvil Block",
        description:
          "Brock gets behind his Anvil for 2.5 seconds, shielding himself and reducing damage he takes.",
        details: "CD 16s | Cost 60 | Duration 2.5s",
        scaling: "80 + 12% bonus Health",
      },
      {
        slot: "E",
        name: "Rockslide",
        description:
          "Brock hurls a boulder that damages and stuns the first enemy it hits.",
        details: "CD 13s | Cost 50 | Range 700",
        scaling: "75 + 40% AD",
      },
      {
        slot: "R",
        name: "Anvil Anvil Anvil",
        description:
          "Brock leaps to a location and raises a wall of Anvil that blocks enemy movement for 3 seconds.",
        details: "CD 120s | Cost 100 | Range 1000 | Wall 3s",
        scaling: "150 + 10% bonus Health",
      },
    ],
  },
  {
    name: "Sable",
    title: "The Silent",
    role: "Assassin",
    lore: "Sable was the quietest thief. She steal and plunders any valuable she sees.",
    splashArtUrl: "https://picsum.photos/seed/sable/1280/720",
    stats: {
      health: stat(600, 99),
      healthRegen: stat(7, 0.8),
      // no mana, abilities are free
      armor: stat(30, 4.7),
      magicResist: stat(32, 2.05),
      moveSpeed: stat(350),
      attackDamage: stat(63, 3.2),
      attackSpeed: stat(0.67, 3),
      attackRange: stat(125),
      critDamage: stat(175),
      gameplayRadius: stat(65),
      attackWindup: stat(15),
    },
    abilities: [
      {
        slot: "Passive",
        name: "Dark Hood",
        description:
          "After standing in a bush for 1.5 seconds, Sable becomes invisible for 1.5 seconds",
      },
      {
        slot: "Q",
        name: "Quill Strike",
        description:
          "Sable throws a fan of three quills, each damaging the first enemy it hits.",
        details: "CD 6s | No cost | Range 600",
        scaling: "40 + 70% bonus AD",
      },
      {
        slot: "W",
        name: "Silent Step",
        description:
          "Sable dashes to a target location in a zigzag, damagin enemies hit.",
        details: "CD 14s | No cost | Range 550",
      },
      {
        slot: "E",
        name: "Shadow Veil",
        description:
          "Sable vanishes for 1.5 seconds, gaining move speed.",
        details: "CD 18s | No cost | Duration 1.5s",
      },
      {
        slot: "R",
        name: "The Ambush",
        description:
          "Sable marks an enemy champion. After a moment she appears behind them dealing damage, with increase damage to low-health targets.",
        details: "CD 90s | No cost | Range 800 | Delay 1s",
        scaling: "120 + 80% bonus AD",
      },
    ],
  },
];

async function main() {
  // make a clean start
  await prisma.champion.deleteMany();

  // make champion and abilities
  for (const { abilities, ...champion } of champions) {
    await prisma.champion.create({
      data: {
        ...champion,
        abilities: { create: abilities },
      },
    });
  }

  console.log(`Seeded ${champions.length} champions.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());