import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../middleware/error.js";

const SALT_ROUNDS = 10;

// Fields that are safe to return. passwordHash is never included.
const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  community: { select: { id: true, name: true, type: true } },
};

function hashResetToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

async function sendResetEmail({ to, name, resetUrl }) {
  if (!env.resendApiKey) return false;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.emailFrom,
      to: [to],
      subject: "Reset your ShareCircle password",
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#242829;">
          <h2 style="color:#3A4A4D;margin-bottom:12px;">Reset your ShareCircle password</h2>
          <p>Hi ${name},</p>
          <p>We received a request to reset the password for your ShareCircle account. Click the button below to choose a new password. This link expires in ${env.resetTokenTtlMinutes} minutes.</p>
          <p style="margin:24px 0;">
            <a href="${resetUrl}" style="display:inline-block;padding:12px 20px;background:#3A4A4D;color:#F9FBFB;text-decoration:none;border-radius:8px;font-weight:600;">Reset Password</a>
          </p>
          <p style="font-size:13px;color:#5B6466;">If you did not request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    throw new Error(`Email provider responded with HTTP ${response.status}`);
  }
  return true;
}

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

export async function requestPasswordReset({ email, origin }) {
  const genericMessage =
    "If an account exists for that email, password reset instructions have been sent.";

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true },
  });

  if (!user) {
    return { message: genericMessage, emailSent: false };
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);
  const expiresAt = new Date(Date.now() + env.resetTokenTtlMinutes * 60 * 1000);

  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const baseUrl =
    origin && env.clientOrigins.includes(origin) ? origin : env.clientUrl;
  const resetUrl = `${baseUrl.replace(/\/+$/, "")}/reset-password?token=${rawToken}`;

  let emailSent = false;
  if (env.resendApiKey) {
    try {
      emailSent = await sendResetEmail({ to: user.email, name: user.name, resetUrl });
    } catch (err) {
      console.error("[auth] Failed to send reset email:", err.message);
    }
  }

  if (!emailSent) {
    console.info(`[auth] Password reset link generated for ${user.email}: ${resetUrl}`);
  }

  return {
    message: genericMessage,
    emailSent,
    expiresInMinutes: env.resetTokenTtlMinutes,
    ...(!emailSent && env.allowDirectResetLink ? { resetUrl } : {}),
  };
}

export async function resetPassword({ token, password }) {
  const tokenHash = hashResetToken(token);
  const now = new Date();

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, expiresAt: true, usedAt: true },
  });

  if (!record || record.usedAt || record.expiresAt <= now) {
    throw new HttpError(
      400,
      "This password reset link is invalid or has expired. Please request a new one.",
    );
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.updateMany({
      where: { userId: record.userId, usedAt: null },
      data: { usedAt: now },
    }),
  ]);

  return {
    message: "Your password has been updated. You can now log in with your new password.",
  };
}
