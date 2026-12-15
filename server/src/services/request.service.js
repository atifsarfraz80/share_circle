import { prisma } from '../config/prisma.js';
import { HttpError } from '../middleware/error.js';

// Get today's date in Pakistan (Asia/Karachi).
function getTodayInPakistan() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

// Convert YYYY-MM-DD into a Date object for Prisma.
function toDate(value) {
  return new Date(`${value}T00:00:00.000Z`);
}

// Fields returned for every borrowing request.
const requestInclude = {
  item: {
    select: {
      id: true,
      title: true,
      imageUrl: true,
    },
  },
  borrower: {
    select: {
      id: true,
      name: true,
    },
  },
  owner: {
    select: {
      id: true,
      name: true,
    },
  },
};

// Format calendar dates as YYYY-MM-DD strings and add computed isOverdue.
function formatRequest(request) {
  const today = getTodayInPakistan();
  const startDate = request.startDate.toISOString().slice(0, 10);
  const endDate = request.endDate.toISOString().slice(0, 10);

  return {
    ...request,
    startDate,
    endDate,
    isOverdue: request.status === 'ACTIVE' && endDate < today,
  };
}

// Create a new borrowing request.
export async function createBorrowRequest(user, data) {
  const { id: borrowerId, communityId } = user;
  const { itemId, startDate, endDate, message } = data;

  // A borrowing request cannot start in the past.
  if (startDate < getTodayInPakistan()) {
    throw new HttpError(400, 'Start date cannot be in the past');
  }

  // Find an active item in the user's community.
  const item = await prisma.item.findFirst({
    where: {
      id: itemId,
      communityId,
      isActive: true,
    },
    select: {
      ownerId: true,
    },
  });

  if (!item) {
    throw new HttpError(404, 'Item not found');
  }

  // Users cannot request their own items.
  if (item.ownerId === borrowerId) {
    throw new HttpError(403, 'You cannot request your own item');
  }

  const start = toDate(startDate);
  const end = toDate(endDate);

  // Prevent accidental duplicate pending requests for the exact same dates.
  const duplicatePending = await prisma.borrowRequest.findFirst({
    where: {
      itemId,
      borrowerId,
      status: 'PENDING',
      startDate: start,
      endDate: end,
    },
    select: { id: true },
  });
  if (duplicatePending) {
    throw new HttpError(409, 'You already have a pending request for these dates');
  }

  const request = await prisma.borrowRequest.create({
    data: {
      itemId,
      borrowerId,
      ownerId: item.ownerId,
      communityId,
      startDate: start,
      endDate: end,
      message: message || null,
    },
    include: requestInclude,
  });

  return formatRequest(request);
}

// Get requests made by the logged-in user.
export async function getMyRequests(user) {
  const requests = await prisma.borrowRequest.findMany({
    where: {
      borrowerId: user.id,
      communityId: user.communityId,
    },
    include: requestInclude,
    orderBy: {
      createdAt: 'desc',
    },
  });

  return requests.map(formatRequest);
}

// Get requests received for the logged-in user's items.
export async function getIncomingRequests(user) {
  const requests = await prisma.borrowRequest.findMany({
    where: {
      ownerId: user.id,
      communityId: user.communityId,
    },
    include: requestInclude,
    orderBy: {
      createdAt: 'desc',
    },
  });

  return requests.map(formatRequest);
}

// Find a request belonging to the user's community.
async function findRequest(user, requestId) {
  const id = Number(requestId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(404, 'Request not found');
  }

  const request = await prisma.borrowRequest.findFirst({
    where: {
      id,
      communityId: user.communityId,
    },
    include: requestInclude,
  });

  if (!request) {
    throw new HttpError(404, 'Request not found');
  }

  return request;
}

// Check who is allowed to perform an action and whether
// the request is currently in a valid status.
async function changeRequestStatus(
  user,
  requestId,
  roleField,
  allowedStatuses,
  nextStatus,
  action,
  extraData = {},
) {
  const request = await findRequest(user, requestId);

  // Only the correct person can perform this action.
  if (request[roleField] !== user.id) {
    throw new HttpError(403, 'You are not allowed to perform this action');
  }

  // Check whether this status transition is allowed.
  if (!allowedStatuses.includes(request.status)) {
    throw new HttpError(
      409,
      `Request cannot be ${action} from status ${request.status}`,
    );
  }

  const updatedRequest = await prisma.borrowRequest.update({
    where: { id: request.id },
    data: {
      status: nextStatus,
      ...extraData,
    },
    include: requestInclude,
  });

  return formatRequest(updatedRequest);
}

// Approve a borrowing request inside a transaction locked on the item row
// so two concurrent approvals for overlapping dates cannot both succeed.
export async function approveRequest(user, requestId) {
  const initial = await findRequest(user, requestId);

  if (initial.ownerId !== user.id) {
    throw new HttpError(403, 'You are not allowed to perform this action');
  }

  const updatedRequest = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Item" WHERE id = ${initial.itemId} FOR UPDATE`;

    const request = await tx.borrowRequest.findFirst({
      where: { id: initial.id, communityId: user.communityId },
      include: {
        ...requestInclude,
        item: { select: { id: true, title: true, imageUrl: true, isActive: true } },
      },
    });

    if (!request) {
      throw new HttpError(404, 'Request not found');
    }

    if (request.status !== 'PENDING') {
      throw new HttpError(
        409,
        `Request cannot be approved from status ${request.status}`,
      );
    }

    if (!request.item.isActive) {
      throw new HttpError(409, 'Cannot approve request for an inactive item');
    }

    // Check for overlapping approved or active requests for this item.
    const overlappingRequest = await tx.borrowRequest.findFirst({
      where: {
        itemId: request.itemId,
        id: { not: request.id },
        status: { in: ['APPROVED', 'ACTIVE'] },
        startDate: { lte: request.endDate },
        endDate: { gte: request.startDate },
      },
    });

    if (overlappingRequest) {
      throw new HttpError(
        409,
        'Dates overlap with another approved or active request',
      );
    }

    return tx.borrowRequest.update({
      where: { id: request.id },
      data: { status: 'APPROVED' },
      include: requestInclude,
    });
  });

  return formatRequest(updatedRequest);
}

// Decline a pending request. Only the owner can decline it.
export async function declineRequest(user, requestId) {
  return changeRequestStatus(
    user, requestId, 'ownerId',
    ['PENDING'], 'DECLINED', 'declined',
  );
}

// Cancel a pending or approved request. Only the borrower can cancel it.
export async function cancelRequest(user, requestId) {
  return changeRequestStatus(
    user, requestId, 'borrowerId',
    ['PENDING', 'APPROVED'], 'CANCELLED', 'cancelled',
  );
}

// Mark an approved request as collected. Only the owner can do this.
export async function collectRequest(user, requestId) {
  const request = await findRequest(user, requestId);

  if (request.ownerId !== user.id) {
    throw new HttpError(403, 'You are not allowed to perform this action');
  }

  if (request.status !== 'APPROVED') {
    throw new HttpError(
      409,
      `Request cannot be collected from status ${request.status}`,
    );
  }

  if (request.endDate.toISOString().slice(0, 10) < getTodayInPakistan()) {
    throw new HttpError(
      409,
      'Cannot collect an approved request after its end date has passed',
    );
  }

  const updatedRequest = await prisma.borrowRequest.update({
    where: { id: request.id },
    data: {
      status: 'ACTIVE',
      collectedAt: new Date(),
    },
    include: requestInclude,
  });

  return formatRequest(updatedRequest);
}

// Mark an active request as returned. Only the owner can do this.
export async function returnRequest(user, requestId) {
  return changeRequestStatus(
    user, requestId, 'ownerId',
    ['ACTIVE'], 'RETURNED', 'returned',
    { returnedAt: new Date() },
  );
}