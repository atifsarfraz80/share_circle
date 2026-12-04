import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../../../server/src/middleware/error.js";

const SALT_ROUNDS = 10;

// Fields that are safe to return. passwordHash is never included.
const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  community: { select: { id: true, name: true, type: true } },
};

export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export async function getSafeUserById(id) {
  return prisma.user.findUnique({ where: { id }, select: safeUserSelect });
}

export async function registerUser({ name, email, password, joinCode }) {
  const community = await prisma.community.findUnique({ where: { joinCode } });
  if (!community) {
    throw new HttpError(400, "Invalid join code");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new HttpError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash, communityId: community.id },
      select: safeUserSelect,
    });
    return { token: signToken(user.id), user };
  } catch (err) {
    // Two registrations with the same email at the same moment
    if (err.code === "P2002") {
      throw new HttpError(409, "An account with this email already exists");
    }
    throw err;
  }
}

export async function loginUser({ email, password }) {
  const found = await prisma.user.findUnique({
    where: { email },
    select: { ...safeUserSelect, passwordHash: true },
  });

  const passwordOk =
    found && (await bcrypt.compare(password, found.passwordHash));
  if (!passwordOk) {
    throw new HttpError(401, "Invalid email or password");
  }

  const { passwordHash, ...user } = found;
  return { token: signToken(user.id), user };
}
