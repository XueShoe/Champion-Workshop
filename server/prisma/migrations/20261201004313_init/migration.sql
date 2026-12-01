-- CreateEnum
CREATE TYPE "Role" AS ENUM ('Assassin', 'Fighter', 'Mage', 'Marksman', 'Support', 'Tank');

-- CreateEnum
CREATE TYPE "AbilitySlot" AS ENUM ('Passive', 'Q', 'W', 'E', 'R');

-- CreateTable
CREATE TABLE "Champion" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "role" "Role" NOT NULL,
    "lore" TEXT NOT NULL,
    "splashArtUrl" VARCHAR(500),
    "stats" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Champion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ability" (
    "id" SERIAL NOT NULL,
    "slot" "AbilitySlot" NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT NOT NULL,
    "details" VARCHAR(200),
    "scaling" VARCHAR(200),
    "championId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ability_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Ability_championId_slot_key" ON "Ability"("championId", "slot");

-- AddForeignKey
ALTER TABLE "Ability" ADD CONSTRAINT "Ability_championId_fkey" FOREIGN KEY ("championId") REFERENCES "Champion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
