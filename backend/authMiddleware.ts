import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { DB, IUser } from "./db";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-career-compass-jwt-key-2026";

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Authentication token is missing or invalid. Please sign in." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

    const user = await DB.findUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: "User associated with this token does not exist." });
    }

    req.user = user;
    next();
  } catch (err: any) {
    console.error("JWT Verification error:", err);
    return res.status(401).json({ error: "Your session has expired. Please sign in again." });
  }
}
