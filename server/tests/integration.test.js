import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import jwt from 'jsonwebtoken';

import app, { authRateLimiter } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { env } from '../src/config/env.js';

let server;
let baseUrl;

function todayInKarachi(offsetDays = 0) {
  const now = new Date(Date.now() + offsetDays * 86400000);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

async function api(path, { method = 'GET', token, body, rawBody, headers = {} } = {}) {
  const finalHeaders = { ...headers };
  if (token) finalHeaders.Authorization = `Bearer ${token}`;
  let payload;
  if (rawBody !== undefined) {
    finalHeaders['Content-Type'] = finalHeaders['Content-Type'] || 'application/json';
    payload = rawBody;
  } else if (body !== undefined) {
    finalHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: finalHeaders,
    body: payload,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, headers: res.headers, json };
}

const TEST_COMMUNITIES = [
  { name: 'E2E Test Society', type: 'SOCIETY', joinCode: 'E2E-SOC-TEST' },
  { name: 'E2E Test Hostel', type: 'HOSTEL', joinCode: 'E2E-HOSTEL-TEST' },
];

const TEST_EMAILS = [
  'ali.e2e@test.local',
  'sara.e2e@test.local',
  'bilal.e2e@test.local',
  'zain.e2e@test.local',
];

const state = {
  communities: {},
  tokens: {},
  users: {},
  items: {},
};

async function cleanupTestArtifacts() {
  const existingCommunities = await prisma.community.findMany({
    where: { joinCode: { in: TEST_COMMUNITIES.map((c) => c.joinCode) } },
    select: { id: true },
  });
  const communityIds = existingCommunities.map((c) => c.id);
  const existingUsers = await prisma.user.findMany({
    where: {
      OR: [
        { email: { in: TEST_EMAILS } },
        ...(communityIds.length ? [{ communityId: { in: communityIds } }] : []),
      ],
    },
    select: { id: true },
  });
  const userIds = existingUsers.map((u) => u.id);

  if (communityIds.length || userIds.length) {
    await prisma.borrowRequest.deleteMany({
      where: {
        OR: [
          ...(communityIds.length ? [{ communityId: { in: communityIds } }] : []),
          ...(userIds.length ? [{ borrowerId: { in: userIds } }, { ownerId: { in: userIds } }] : []),
        ],
      },
    });
    await prisma.item.deleteMany({
      where: {
        OR: [
          ...(communityIds.length ? [{ communityId: { in: communityIds } }] : []),
          ...(userIds.length ? [{ ownerId: { in: userIds } }] : []),
        ],
      },
    });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.community.deleteMany({ where: { id: { in: communityIds } } });
  }
}

before(async () => {
  authRateLimiter.reset();
  await cleanupTestArtifacts();

  for (const c of TEST_COMMUNITIES) {
    const row = await prisma.community.create({ data: c });
    state.communities[c.joinCode] = row;
  }

  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}/api`;
});

after(async () => {
  await cleanupTestArtifacts();
  authRateLimiter.reset();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await prisma.$disconnect();
});

test('1. Health, security headers, CORS, 404 & auth middleware checks', async () => {
  const health = await api('/health', {
    headers: { Origin: env.clientOrigins[0] },
  });
  assert.equal(health.status, 200);
  assert.deepEqual(health.json, { data: { status: 'ok', db: 'connected' } });
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(health.headers.get('x-frame-options'), 'DENY');
  assert.equal(health.headers.get('access-control-allow-origin'), env.clientOrigins[0]);

  const disallowedCors = await api('/health', {
    headers: { Origin: 'https://evil.example.com' },
  });
  assert.equal(disallowedCors.headers.get('access-control-allow-origin'), null);

  const notFound = await api('/does-not-exist');
  assert.equal(notFound.status, 404);

  const malformed = await api('/auth/login', {
    method: 'POST',
    rawBody: '{"email": "a@b.com",',
  });
  assert.equal(malformed.status, 400);

  assert.equal((await api('/users/me')).status, 401);
  assert.equal((await api('/users/me', { headers: { Authorization: 'Basic abc' } })).status, 401);
  assert.equal((await api('/users/me', { token: 'invalid.jwt.token' })).status, 401);

  const expiredToken = jwt.sign({ sub: '999999' }, env.jwtSecret, { expiresIn: -10 });
  assert.equal((await api('/users/me', { token: expiredToken })).status, 401);

  const ghostToken = jwt.sign({ sub: '99999999' }, env.jwtSecret, { expiresIn: '1h' });
  assert.equal((await api('/users/me', { token: ghostToken })).status, 401);
});

test('2. Community join code & Auth module (register, duplicate, login, /users/me)', async () => {
  const badCode = await api('/auth/register', {
    method: 'POST',
    body: {
      name: 'Invalid User',
      email: 'bad.e2e@test.local',
      password: 'Password123',
      joinCode: 'NO-SUCH-CODE',
    },
  });
  assert.equal(badCode.status, 400);
  assert.equal(badCode.json.message, 'Invalid join code');

  const u1 = await api('/auth/register', {
    method: 'POST',
    body: {
      name: 'Ali E2E',
      email: '  Ali.E2E@Test.Local ',
      password: 'Password123',
      joinCode: '  e2e-soc-test  ',
    },
  });
  assert.equal(u1.status, 201);
  assert.equal(u1.json.data.user.email, 'ali.e2e@test.local');
  assert.equal('passwordHash' in u1.json.data.user, false);
  state.tokens.ali = u1.json.data.token;
  state.users.ali = u1.json.data.user;

  const dup = await api('/auth/register', {
    method: 'POST',
    body: {
      name: 'Ali Clone',
      email: 'ALI.E2E@TEST.LOCAL',
      password: 'Password123',
      joinCode: 'E2E-SOC-TEST',
    },
  });
  assert.equal(dup.status, 409);

  const u2 = await api('/auth/register', {
    method: 'POST',
    body: {
      name: 'Sara E2E',
      email: 'sara.e2e@test.local',
      password: 'Password123',
      joinCode: 'E2E-SOC-TEST',
    },
  });
  assert.equal(u2.status, 201);
  state.tokens.sara = u2.json.data.token;
  state.users.sara = u2.json.data.user;

  const u3 = await api('/auth/register', {
    method: 'POST',
    body: {
      name: 'Bilal E2E',
      email: 'bilal.e2e@test.local',
      password: 'Password123',
      joinCode: 'E2E-SOC-TEST',
    },
  });
  assert.equal(u3.status, 201);
  state.tokens.bilal = u3.json.data.token;
  state.users.bilal = u3.json.data.user;

  const u4 = await api('/auth/register', {
    method: 'POST',
    body: {
      name: 'Zain E2E',
      email: 'zain.e2e@test.local',
      password: 'Password123',
      joinCode: 'e2e-hostel-test',
    },
  });
  assert.equal(u4.status, 201);
  state.tokens.zain = u4.json.data.token;
  state.users.zain = u4.json.data.user;

  const loginOk = await api('/auth/login', {
    method: 'POST',
    body: { email: 'SARA.E2E@TEST.LOCAL', password: 'Password123' },
  });
  assert.equal(loginOk.status, 200);

  const badPass = await api('/auth/login', {
    method: 'POST',
    body: { email: 'sara.e2e@test.local', password: 'WrongPassword' },
  });
  const unknownEmail = await api('/auth/login', {
    method: 'POST',
    body: { email: 'nobody@test.local', password: 'Password123' },
  });
  assert.equal(badPass.status, 401);
  assert.equal(unknownEmail.status, 401);
  assert.equal(badPass.json.message, unknownEmail.json.message);

  const me = await api('/users/me', { token: state.tokens.ali });
  assert.equal(me.status, 200);
  assert.equal(me.json.data.id, state.users.ali.id);
});

test('3. Items module (CRUD, filters, fee coercion, isolation, soft delete)', async () => {
  const drillRes = await api('/items', {
    method: 'POST',
    token: state.tokens.ali,
    body: {
      title: 'Bosch Cordless Drill',
      description: '18V cordless drill with 2 batteries and full bit set.',
      category: 'TOOLS',
      condition: 'LIKE_NEW',
      feeType: 'PAID',
      feePerDay: 250,
      imageUrl: 'https://example.com/drill.jpg',
      ownerId: state.users.sara.id,
      communityId: state.communities['E2E-HOSTEL-TEST'].id,
    },
  });
  assert.equal(drillRes.status, 201);
  assert.equal(drillRes.json.data.owner.id, state.users.ali.id);
  assert.equal(drillRes.json.data.communityId, state.communities['E2E-SOC-TEST'].id);
  state.items.drill = drillRes.json.data;

  const tentRes = await api('/items', {
    method: 'POST',
    token: state.tokens.ali,
    body: {
      title: '4-Person Camping Tent',
      description: 'Waterproof dome tent for weekend family trips.',
      category: 'SPORTS_OUTDOORS',
      feeType: 'FREE',
      feePerDay: 999,
    },
  });
  assert.equal(tentRes.status, 201);
  assert.equal(tentRes.json.data.feePerDay, 0);
  state.items.tent = tentRes.json.data;

  const cameraRes = await api('/items', {
    method: 'POST',
    token: state.tokens.sara,
    body: {
      title: 'Canon DSLR Camera',
      description: 'EOS 80D with 18-55mm lens and carrying bag.',
      category: 'ELECTRONICS',
      condition: 'GOOD',
      feeType: 'PAID',
      feePerDay: 500,
    },
  });
  assert.equal(cameraRes.status, 201);
  state.items.camera = cameraRes.json.data;

  // Cross-community isolation
  assert.equal((await api('/items', { token: state.tokens.zain })).json.data.length, 0);
  assert.equal((await api(`/items/${state.items.drill.id}`, { token: state.tokens.zain })).status, 404);
  assert.equal((await api(`/items/${state.items.drill.id}`, {
    method: 'PUT',
    token: state.tokens.zain,
    body: { title: 'Hacked' },
  })).status, 404);

  // Non-owner in same community -> 403
  assert.equal((await api(`/items/${state.items.drill.id}`, {
    method: 'PUT',
    token: state.tokens.sara,
    body: { title: 'Hijack' },
  })).status, 403);

  // Soft delete
  const tempRes = await api('/items', {
    method: 'POST',
    token: state.tokens.ali,
    body: {
      title: 'Old Ladder',
      description: 'Aluminum step ladder, 6 feet tall.',
      category: 'HOME',
    },
  });
  const tempId = tempRes.json.data.id;
  const delRes = await api(`/items/${tempId}`, { method: 'DELETE', token: state.tokens.ali });
  assert.equal(delRes.status, 200);
  assert.equal((await api(`/items/${tempId}`, { token: state.tokens.ali })).status, 200);
  assert.equal((await api(`/items/${tempId}`, { token: state.tokens.sara })).status, 404);
  state.items.inactiveId = tempId;
});

test('4. Borrow requests (YYYY-MM-DD dates, duplicate guard, fee lock, concurrency lock, lifecycle, overdue)', async () => {
  const today = todayInKarachi(0);
  const yesterday = todayInKarachi(-1);
  const d1 = todayInKarachi(1);
  const d2 = todayInKarachi(2);
  const d3 = todayInKarachi(3);
  const d4 = todayInKarachi(4);
  const d5 = todayInKarachi(5);
  const d6 = todayInKarachi(6);

  // Validation & authorization checks
  assert.equal((await api('/requests', {
    method: 'POST',
    token: state.tokens.ali,
    body: { itemId: state.items.drill.id, startDate: d1, endDate: d2 },
  })).status, 403);

  assert.equal((await api('/requests', {
    method: 'POST',
    token: state.tokens.sara,
    body: { itemId: state.items.inactiveId, startDate: d1, endDate: d2 },
  })).status, 404);

  assert.equal((await api('/requests', {
    method: 'POST',
    token: state.tokens.zain,
    body: { itemId: state.items.drill.id, startDate: d1, endDate: d2 },
  })).status, 404);

  assert.equal((await api('/requests', {
    method: 'POST',
    token: state.tokens.sara,
    body: { itemId: state.items.drill.id, startDate: yesterday, endDate: d1 },
  })).status, 400);

  // Request creation returns YYYY-MM-DD strings
  const saraReq = await api('/requests', {
    method: 'POST',
    token: state.tokens.sara,
    body: {
      itemId: state.items.drill.id,
      startDate: d2,
      endDate: d4,
      message: 'Need drill for shelf project.',
    },
  });
  assert.equal(saraReq.status, 201);
  assert.equal(saraReq.json.data.startDate, d2);
  assert.equal(saraReq.json.data.endDate, d4);
  assert.equal(saraReq.json.data.isOverdue, false);

  // Duplicate identical PENDING request is rejected (409)
  const dupPending = await api('/requests', {
    method: 'POST',
    token: state.tokens.sara,
    body: {
      itemId: state.items.drill.id,
      startDate: d2,
      endDate: d4,
    },
  });
  assert.equal(dupPending.status, 409);

  // Fee cannot be modified while open requests exist (409), while title/description edit still works (200)
  const feeEditBlocked = await api(`/items/${state.items.drill.id}`, {
    method: 'PUT',
    token: state.tokens.ali,
    body: { feePerDay: 900 },
  });
  assert.equal(feeEditBlocked.status, 409);

  const descEditAllowed = await api(`/items/${state.items.drill.id}`, {
    method: 'PUT',
    token: state.tokens.ali,
    body: { description: '18V cordless drill with 2 batteries, charger, and full bit set.' },
  });
  assert.equal(descEditAllowed.status, 200);

  // Overlapping PENDING request from Bilal [d3..d5]
  const bilalReq = await api('/requests', {
    method: 'POST',
    token: state.tokens.bilal,
    body: { itemId: state.items.drill.id, startDate: d3, endDate: d5 },
  });
  assert.equal(bilalReq.status, 201);

  // Concurrent approval race test: approve Sara [d2..d4] and Bilal [d3..d5] simultaneously
  // Strictly ONE must succeed (200) and ONE must fail with overlap conflict (409).
  const [race1, race2] = await Promise.all([
    api(`/requests/${saraReq.json.data.id}/approve`, { method: 'PATCH', token: state.tokens.ali }),
    api(`/requests/${bilalReq.json.data.id}/approve`, { method: 'PATCH', token: state.tokens.ali }),
  ]);
  const statuses = [race1.status, race2.status].sort((a, b) => a - b);
  assert.deepEqual(statuses, [200, 409]);

  // Cancel whichever won so we can test clean full lifecycle on a fresh request
  const winnerId = race1.status === 200 ? saraReq.json.data.id : bilalReq.json.data.id;
  const winnerToken = race1.status === 200 ? state.tokens.sara : state.tokens.bilal;
  const loserId = race1.status === 200 ? bilalReq.json.data.id : saraReq.json.data.id;

  assert.equal((await api(`/requests/${winnerId}/cancel`, { method: 'PATCH', token: winnerToken })).status, 200);
  assert.equal((await api(`/requests/${loserId}/decline`, { method: 'PATCH', token: state.tokens.ali })).status, 200);

  // Full cycle on non-overlapping request [d5..d6]
  const cycleReq = await api('/requests', {
    method: 'POST',
    token: state.tokens.sara,
    body: { itemId: state.items.drill.id, startDate: d5, endDate: d6 },
  });
  assert.equal(cycleReq.status, 201);
  const reqId = cycleReq.json.data.id;

  assert.equal((await api(`/requests/${reqId}/approve`, { method: 'PATCH', token: state.tokens.ali })).status, 200);
  const collected = await api(`/requests/${reqId}/collect`, { method: 'PATCH', token: state.tokens.ali });
  assert.equal(collected.status, 200);
  assert.equal(collected.json.data.status, 'ACTIVE');
  assert.ok(collected.json.data.collectedAt);

  // Cannot cancel ACTIVE (409) or deactivate item with ACTIVE request (409)
  assert.equal((await api(`/requests/${reqId}/cancel`, { method: 'PATCH', token: state.tokens.sara })).status, 409);
  assert.equal((await api(`/items/${state.items.drill.id}`, { method: 'DELETE', token: state.tokens.ali })).status, 409);

  const returned = await api(`/requests/${reqId}/return`, { method: 'PATCH', token: state.tokens.ali });
  assert.equal(returned.status, 200);
  assert.equal(returned.json.data.status, 'RETURNED');
  assert.ok(returned.json.data.returnedAt);

  // Past-endDate APPROVED request cannot be collected (409)
  const expiredApproveReq = await api('/requests', {
    method: 'POST',
    token: state.tokens.ali,
    body: { itemId: state.items.camera.id, startDate: today, endDate: today },
  });
  assert.equal(expiredApproveReq.status, 201);
  assert.equal((await api(`/requests/${expiredApproveReq.json.data.id}/approve`, { method: 'PATCH', token: state.tokens.sara })).status, 200);

  await prisma.borrowRequest.update({
    where: { id: expiredApproveReq.json.data.id },
    data: {
      startDate: new Date(`${todayInKarachi(-3)}T00:00:00.000Z`),
      endDate: new Date(`${yesterday}T00:00:00.000Z`),
    },
  });
  const lateCollect = await api(`/requests/${expiredApproveReq.json.data.id}/collect`, {
    method: 'PATCH',
    token: state.tokens.sara,
  });
  assert.equal(lateCollect.status, 409);

  // Overdue check on ACTIVE request with endDate < today
  await prisma.borrowRequest.update({
    where: { id: expiredApproveReq.json.data.id },
    data: { status: 'ACTIVE', collectedAt: new Date() },
  });
  const mine = await api('/requests/mine', { token: state.tokens.ali });
  const overdue = mine.json.data.find((r) => r.id === expiredApproveReq.json.data.id);
  assert.equal(overdue.isOverdue, true);
  assert.equal(overdue.startDate, todayInKarachi(-3));
  assert.equal(overdue.endDate, yesterday);
});
