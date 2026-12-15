import { prisma } from '../config/prisma.js';
import { HttpError } from '../middleware/error.js';

const ownerSelect = { select: { id: true, name: true } };

// Shape returned to the client (see "Item" in docs/API.md).
function toItemDto(item, userId) {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    category: item.category,
    condition: item.condition,
    imageUrl: item.imageUrl,
    feeType: item.feeType,
    feePerDay: item.feePerDay,
    isActive: item.isActive,
    isMine: item.ownerId === userId,
    communityId: item.communityId,
    owner: item.owner,
    createdAt: item.createdAt,
  };
}

// Finds an item in the user's community or throws 404 (never reveals other communities).
async function findInCommunity(id, communityId) {
  const item = await prisma.item.findFirst({
    where: { id, communityId },
    include: { owner: ownerSelect },
  });
  if (!item) throw new HttpError(404, 'Item not found');
  return item;
}

function assertOwner(item, userId) {
  if (item.ownerId !== userId) {
    throw new HttpError(403, 'You can only change your own items');
  }
}

export async function listItems(user, { search, category }) {
  const where = {
    communityId: user.communityId,
    isActive: true,
    ownerId: { not: user.id },
    ...(category && { category }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ],
    }),
  };

  const items = await prisma.item.findMany({
    where,
    include: { owner: ownerSelect },
    orderBy: { createdAt: 'desc' },
  });
  return items.map((item) => toItemDto(item, user.id));
}

export async function listMyItems(user) {
  const items = await prisma.item.findMany({
    where: { ownerId: user.id, communityId: user.communityId },
    include: { owner: ownerSelect },
    orderBy: { createdAt: 'desc' },
  });
  return items.map((item) => toItemDto(item, user.id));
}

export async function getItem(user, id) {
  const item = await findInCommunity(id, user.communityId);
  // Deactivated items are only visible to their owner.
  if (!item.isActive && item.ownerId !== user.id) {
    throw new HttpError(404, 'Item not found');
  }
  return toItemDto(item, user.id);
}

export async function createItem(user, data) {
  const feeType = data.feeType ?? 'FREE';
  const item = await prisma.item.create({
    data: {
      title: data.title,
      description: data.description,
      category: data.category,
      condition: data.condition,
      imageUrl: data.imageUrl ?? null,
      feeType,
      feePerDay: feeType === 'PAID' ? data.feePerDay : 0,
      // Owner and community always come from the token, never the body.
      ownerId: user.id,
      communityId: user.communityId,
    },
    include: { owner: ownerSelect },
  });
  return toItemDto(item, user.id);
}

export async function updateItem(user, id, data) {
  const existing = await findInCommunity(id, user.communityId);
  assertOwner(existing, user.id);

  // The fee rule depends on the final values, so combine old and new.
  const feeType = data.feeType ?? existing.feeType;
  const rawFee = data.feePerDay ?? existing.feePerDay;
  if (feeType === 'PAID' && !(rawFee > 0)) {
    throw new HttpError(400, 'Validation failed', [
      { field: 'feePerDay', message: 'Fee per day must be above 0 for paid items' },
    ]);
  }
  const feePerDay = feeType === 'FREE' ? 0 : rawFee;

  // Do not let an owner change pricing after requests have been placed against it.
  if (feeType !== existing.feeType || feePerDay !== existing.feePerDay) {
    const openRequests = await prisma.borrowRequest.count({
      where: { itemId: id, status: { in: ['PENDING', 'APPROVED', 'ACTIVE'] } },
    });
    if (openRequests > 0) {
      throw new HttpError(409, 'Cannot change fee while item has open requests');
    }
  }

  const item = await prisma.item.update({
    where: { id },
    data: { ...data, feeType, feePerDay },
    include: { owner: ownerSelect },
  });
  return toItemDto(item, user.id);
}

// Soft delete: the row stays, isActive becomes false.
export async function deactivateItem(user, id) {
  const existing = await findInCommunity(id, user.communityId);
  assertOwner(existing, user.id);

  const openRequests = await prisma.borrowRequest.count({
    where: { itemId: id, status: { in: ['PENDING', 'APPROVED', 'ACTIVE'] } },
  });
  if (openRequests > 0) {
    throw new HttpError(409, 'Item has open requests');
  }

  await prisma.item.update({ where: { id }, data: { isActive: false } });
  return { id, isActive: false };
}
