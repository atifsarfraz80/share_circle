import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const communities = [
    { name: "Demo University", type: "UNIVERSITY", joinCode: "DEMO-UNI" },
    { name: "Green Valley Society", type: "SOCIETY", joinCode: "GREEN-VALLEY" },
  ];
  for (const c of communities) {
    await prisma.community.upsert({
      where: { joinCode: c.joinCode },
      update: {},
      create: c,
    });
  }
  console.log("Seeded communities");
}

main().finally(() => prisma.$disconnect());
