import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function dateOffset(days) {
  const now = new Date(Date.now() + days * 86400000);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return new Date(`${map.year}-${map.month}-${map.day}T00:00:00.000Z`);
}

async function main() {
  const communitiesData = [
    { name: 'Demo University', type: 'UNIVERSITY', joinCode: 'DEMO-UNI' },
    { name: 'Green Valley Society', type: 'SOCIETY', joinCode: 'GREEN-VALLEY' },
    { name: 'Margalla View Society', type: 'SOCIETY', joinCode: 'MARGALLA-2026' },
    { name: 'Pine Hostel', type: 'HOSTEL', joinCode: 'PINE-HOSTEL' },
  ];

  const communities = {};
  for (const c of communitiesData) {
    communities[c.joinCode] = await prisma.community.upsert({
      where: { joinCode: c.joinCode },
      update: { name: c.name, type: c.type },
      create: c,
    });
  }

  const passwordHash = await bcrypt.hash('Password123', 10);

  const usersData = [
    { name: 'Ali Lender', email: 'ali.lender@margalla.test', code: 'MARGALLA-2026' },
    { name: 'Sara Borrower', email: 'sara.borrower@margalla.test', code: 'MARGALLA-2026' },
    { name: 'Bilal Neighbor', email: 'bilal.third@margalla.test', code: 'MARGALLA-2026' },
    { name: 'Hamza Tariq', email: 'hamza.ui@margalla.test', code: 'MARGALLA-2026' },
    { name: 'Usman Tariq', email: 'usman.uni@demo.test', code: 'DEMO-UNI' },
    { name: 'Ayesha Siddiqui', email: 'ayesha.uni@demo.test', code: 'DEMO-UNI' },
    { name: 'Zain Hostel', email: 'zain.pine@hostel.test', code: 'PINE-HOSTEL' },
  ];

  const users = {};
  for (const u of usersData) {
    users[u.email] = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, communityId: communities[u.code].id },
      create: {
        name: u.name,
        email: u.email,
        passwordHash,
        communityId: communities[u.code].id,
      },
    });
  }

  async function ensureItem(ownerEmail, data) {
    const owner = users[ownerEmail];
    const existing = await prisma.item.findFirst({
      where: { ownerId: owner.id, communityId: owner.communityId, title: data.title },
    });
    if (existing) return existing;
    return prisma.item.create({
      data: {
        ...data,
        ownerId: owner.id,
        communityId: owner.communityId,
      },
    });
  }

  const drill = await ensureItem('ali.lender@margalla.test', {
    title: 'Bosch Cordless Drill',
    description: '18V cordless drill with 2 batteries and full bit set.',
    category: 'TOOLS',
    condition: 'LIKE_NEW',
    feeType: 'PAID',
    feePerDay: 250,
  });

  const tent = await ensureItem('ali.lender@margalla.test', {
    title: '4-Person Camping Tent',
    description: 'Waterproof dome tent for weekend family trips.',
    category: 'SPORTS_OUTDOORS',
    condition: 'GOOD',
    feeType: 'FREE',
    feePerDay: 0,
  });

  const camera = await ensureItem('sara.borrower@margalla.test', {
    title: 'Canon DSLR Camera',
    description: 'EOS 80D with 18-55mm lens and carrying bag.',
    category: 'ELECTRONICS',
    condition: 'GOOD',
    feeType: 'PAID',
    feePerDay: 500,
  });

  const iron = await ensureItem('hamza.ui@margalla.test', {
    title: 'Portable Soldering Iron',
    description: '60W temperature-controlled soldering iron with stand and solder wire.',
    category: 'TOOLS',
    condition: 'GOOD',
    feeType: 'FREE',
    feePerDay: 0,
  });

  const calcBook = await ensureItem('usman.uni@demo.test', {
    title: 'Clean Code & Design Patterns Bundle',
    description: 'Two hardcover software engineering textbooks in neat condition.',
    category: 'BOOKS',
    condition: 'LIKE_NEW',
    feeType: 'FREE',
    feePerDay: 0,
  });

  const kettle = await ensureItem('zain.pine@hostel.test', {
    title: 'Electric Kettle 1.7L',
    description: 'Stainless steel rapid-boil kettle for hostel rooms.',
    category: 'KITCHEN',
    condition: 'GOOD',
    feeType: 'FREE',
    feePerDay: 0,
  });

  async function ensureRequest(item, borrowerEmail, payload) {
    const borrower = users[borrowerEmail];
    const existing = await prisma.borrowRequest.findFirst({
      where: {
        itemId: item.id,
        borrowerId: borrower.id,
        status: payload.status,
      },
    });
    if (existing) return existing;
    return prisma.borrowRequest.create({
      data: {
        itemId: item.id,
        borrowerId: borrower.id,
        ownerId: item.ownerId,
        communityId: item.communityId,
        ...payload,
      },
    });
  }

  // Pending request (for live Approve/Decline demo in viva)
  await ensureRequest(iron, 'sara.borrower@margalla.test', {
    startDate: dateOffset(2),
    endDate: dateOffset(4),
    message: 'Need the soldering iron for an Arduino repair.',
    status: 'PENDING',
  });

  // Approved request (for live Mark as Collected demo in viva)
  await ensureRequest(drill, 'bilal.third@margalla.test', {
    startDate: dateOffset(5),
    endDate: dateOffset(7),
    message: 'Hanging wall shelves this weekend.',
    status: 'APPROVED',
  });

  // Active overdue request (to demonstrate Overdue badge & alert)
  await ensureRequest(camera, 'ali.lender@margalla.test', {
    startDate: dateOffset(-3),
    endDate: dateOffset(-1),
    message: 'Borrowing camera for society event.',
    status: 'ACTIVE',
    collectedAt: new Date(Date.now() - 3 * 86400000),
  });

  // Returned request (completed cycle)
  await ensureRequest(tent, 'hamza.ui@margalla.test', {
    startDate: dateOffset(1),
    endDate: dateOffset(3),
    message: 'Weekend Margalla hills hike.',
    status: 'RETURNED',
    collectedAt: new Date(),
    returnedAt: new Date(),
  });

  // Demo University pending request
  await ensureRequest(calcBook, 'ayesha.uni@demo.test', {
    startDate: dateOffset(1),
    endDate: dateOffset(5),
    message: 'Need for software engineering assignment.',
    status: 'PENDING',
  });

  console.log('Seeded demo communities, users, items, and requests.');
  console.log(`Pine Hostel sample item created: ${kettle.title}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
