import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { HttpError } from "./error.js";

// Protects a route. On success sets req.user = { id, communityId }.
export async function requireAuth(req, res, next) {
  try {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) {
      throw new HttpError(401, "Authentication required");
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      throw new HttpError(401, "Invalid or expired token");
    }

    const user = await prisma.user.findUnique({
      where: { id: Number(payload.sub) },
      select: { id: true, communityId: true },
    });
    if (!user) {
      throw new HttpError(401, "Invalid or expired token");
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
