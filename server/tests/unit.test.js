import test from 'node:test';
import assert from 'node:assert/strict';

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../src/validators/auth.validator.js';
import { createItemSchema, updateItemSchema, listQuerySchema } from '../src/validators/item.validator.js';
import { createRequestSchema } from '../src/validators/request.validator.js';
import { createRateLimiter, securityHeaders } from '../src/middleware/security.js';
import {
  categoryLabel,
  conditionLabel,
  formatFee,
  formatFeeShort,
  formatCalendarDate,
  formatTimestampDate,
  countInclusiveDays,
  getTodayPakistan,
} from '../../client/src/constants/items.js';

test('auth.validator: registerSchema normalizes email and joinCode and enforces bounds', () => {
  const ok = registerSchema.safeParse({
    name: '  Sara Ahmed  ',
    email: '  Sara.Ahmed@Example.COM  ',
    password: 'password123',
    joinCode: '  margalla-2026 ',
  });
  assert.equal(ok.success, true);
  assert.equal(ok.data.name, 'Sara Ahmed');
  assert.equal(ok.data.email, 'sara.ahmed@example.com');
  assert.equal(ok.data.joinCode, 'MARGALLA-2026');

  assert.equal(registerSchema.safeParse({ name: ' A ', email: 'a@b.com', password: 'password123', joinCode: 'CODE' }).success, false);
  assert.equal(registerSchema.safeParse({ name: 'Ali', email: 'a@b.com', password: '1234567', joinCode: 'CODE' }).success, false);
  assert.equal(registerSchema.safeParse({ name: 'Ali', email: 'a@b.com', password: 'x'.repeat(73), joinCode: 'CODE' }).success, false);
  assert.equal(registerSchema.safeParse({ name: 'Ali', email: 'a@b.com', password: 'password123', joinCode: '   ' }).success, false);
});

test('auth.validator: loginSchema normalizes email and requires password', () => {
  const ok = loginSchema.safeParse({ email: ' User@Mail.com ', password: 'secret' });
  assert.equal(ok.success, true);
  assert.equal(ok.data.email, 'user@mail.com');
  assert.equal(loginSchema.safeParse({ email: 'user@mail.com', password: '' }).success, false);
});

test('auth.validator: forgotPasswordSchema and resetPasswordSchema validate reset flow', () => {
  const forgotOk = forgotPasswordSchema.safeParse({ email: '  Student@Uni.EDU  ' });
  assert.equal(forgotOk.success, true);
  assert.equal(forgotOk.data.email, 'student@uni.edu');
  assert.equal(forgotPasswordSchema.safeParse({ email: 'not-an-email' }).success, false);

  const resetOk = resetPasswordSchema.safeParse({
    token: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    password: 'newpassword123',
  });
  assert.equal(resetOk.success, true);
  assert.equal(resetPasswordSchema.safeParse({ token: 'short', password: 'newpassword123' }).success, false);
  assert.equal(resetPasswordSchema.safeParse({ token: 'a1b2c3d4e5f6g7h8i9j0', password: '123' }).success, false);
});

test('item.validator: createItemSchema, updateItemSchema, and listQuerySchema', () => {
  const freeOk = createItemSchema.safeParse({
    title: '  Camping Tent  ',
    description: '4-person waterproof camping tent with poles and stakes.',
    category: 'SPORTS_OUTDOORS',
  });
  assert.equal(freeOk.success, true);
  assert.equal(freeOk.data.title, 'Camping Tent');

  assert.equal(createItemSchema.safeParse({
    title: 'Cordless Drill',
    description: '18V cordless drill with spare battery.',
    category: 'TOOLS',
    feeType: 'PAID',
    feePerDay: 0,
  }).success, false);

  assert.equal(createItemSchema.safeParse({
    title: 'Cordless Drill',
    description: '18V cordless drill with spare battery.',
    category: 'TOOLS',
    feeType: 'PAID',
    feePerDay: 12.5,
  }).success, false);

  assert.equal(createItemSchema.safeParse({
    title: 'Cordless Drill',
    description: '18V cordless drill with spare battery.',
    category: 'TOOLS',
    imageUrl: 'http://example.com/drill.jpg',
  }).success, false);

  assert.equal(createItemSchema.safeParse({
    title: 'Cordless Drill',
    description: '18V cordless drill with spare battery.',
    category: 'TOOLS',
    feeType: 'PAID',
    feePerDay: 200,
    imageUrl: 'https://example.com/drill.jpg',
  }).success, true);

  assert.equal(updateItemSchema.safeParse({}).success, false);
  assert.equal(updateItemSchema.safeParse({ title: 'Updated Title' }).success, true);
  assert.equal(listQuerySchema.safeParse({ search: 'drill', category: 'TOOLS' }).success, true);
  assert.equal(listQuerySchema.safeParse({ category: 'UNKNOWN_CAT' }).success, false);
});

test('request.validator: createRequestSchema validates dates and note length', () => {
  const sameDay = createRequestSchema.safeParse({
    itemId: 1,
    startDate: '2026-12-20',
    endDate: '2026-12-20',
    message: '  Need for a day  ',
  });
  assert.equal(sameDay.success, true);
  assert.equal(sameDay.data.message, 'Need for a day');

  assert.equal(createRequestSchema.safeParse({ itemId: 1, startDate: '2026-12-20', endDate: '2026-12-19' }).success, false);
  assert.equal(createRequestSchema.safeParse({ itemId: 1, startDate: '2026-02-30', endDate: '2026-03-01' }).success, false);
  assert.equal(createRequestSchema.safeParse({ itemId: 1, startDate: '2026-12-20', endDate: '2026-12-21', message: 'a'.repeat(301) }).success, false);
});

test('security middleware sets headers and enforces rate limits cleanly', () => {
  const headers = {};
  const res = {
    statusCode: 200,
    body: null,
    setHeader(k, v) { headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
  };

  let nextCalled = false;
  securityHeaders({}, res, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['X-Frame-Options'], 'DENY');

  const limiter = createRateLimiter({ windowMs: 60_000, max: 2 });
  const req = { ip: '127.0.0.1' };
  let count = 0;
  limiter(req, res, () => { count += 1; });
  limiter(req, res, () => { count += 1; });
  limiter(req, res, () => { count += 1; });
  assert.equal(count, 2);
  assert.equal(res.statusCode, 429);
  limiter.reset();
  limiter(req, res, () => { count += 1; });
  assert.equal(count, 3);
});

test('client constants/items helpers format labels, fees, calendar dates, and PKT timestamps', () => {
  assert.equal(categoryLabel('SPORTS_OUTDOORS'), 'Sports & Outdoors');
  assert.equal(conditionLabel('LIKE_NEW'), 'Like new');
  assert.equal(formatFee({ feeType: 'FREE', feePerDay: 0 }), 'Free to borrow');
  assert.equal(formatFee({ feeType: 'PAID', feePerDay: 250 }), 'Rs 250 / day');
  assert.equal(formatFeeShort({ feeType: 'PAID', feePerDay: 250 }), 'Rs 250/day');
  assert.equal(formatCalendarDate('2026-12-16'), 'Dec 16, 2026');
  // 2026-12-15T19:15:00.000Z is 2026-12-16 00:15 PKT (Asia/Karachi, UTC+5)
  assert.equal(formatTimestampDate('2026-12-15T19:15:00.000Z'), 'Dec 16, 2026');
  assert.equal(countInclusiveDays('2026-12-16', '2026-12-16'), 1);
  assert.equal(countInclusiveDays('2026-12-16', '2026-12-18'), 3);
  assert.equal(countInclusiveDays('2026-12-18', '2026-12-16'), 0);
  assert.match(getTodayPakistan(), /^\d{4}-\d{2}-\d{2}$/);
});
