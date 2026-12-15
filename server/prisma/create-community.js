import 'dotenv/config';
import { PrismaClient, CommunityType } from '@prisma/client';
import crypto from 'node:crypto';

const prisma = new PrismaClient();
const VALID_TYPES = Object.values(CommunityType);

function generateJoinCode(name) {
  const prefix = name
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .split('-')
    .slice(0, 2)
    .join('-') || 'CIRCLE';
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${suffix}`;
}

async function main() {
  const [, , nameArg, typeArg = 'SOCIETY', codeArg] = process.argv;

  if (!nameArg || nameArg === '--help' || nameArg === '-h') {
    console.log('Usage: node prisma/create-community.js "<Community Name>" [UNIVERSITY|HOSTEL|SOCIETY|OTHER] [JOIN-CODE]');
    process.exit(nameArg ? 0 : 1);
  }

  const name = nameArg.trim();
  const type = typeArg.trim().toUpperCase();
  const joinCode = (codeArg || generateJoinCode(name)).trim().toUpperCase();

  if (name.length < 2) {
    console.error('Community name must be at least 2 characters.');
    process.exit(1);
  }
  if (!VALID_TYPES.includes(type)) {
    console.error(`Invalid community type "${type}". Valid types: ${VALID_TYPES.join(', ')}`);
    process.exit(1);
  }
  if (joinCode.length < 3) {
    console.error('Join code must be at least 3 characters.');
    process.exit(1);
  }

  const community = await prisma.community.upsert({
    where: { joinCode },
    update: { name, type },
    create: { name, type, joinCode },
  });

  console.log(JSON.stringify(community, null, 2));
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
