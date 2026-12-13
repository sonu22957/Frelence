import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "admin_token";

export const ADMIN_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 7 * 24 * 60 * 60,
};

// Get JWT Secret
function getJWTSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();

  if (!secret) {
    throw new Error("Please add JWT_SECRET in your .env or .env.local file");
  }

  return secret;
}

// Admin Token Payload
export interface AuthTokenPayload extends JwtPayload {
  adminId: string;
  role: "admin";
}

// Generate JWT Token
export function generateToken(adminId: string): string {
  const secret = getJWTSecret();

  const payload: AuthTokenPayload = {
    adminId,
    role: "admin",
  };

  const options: SignOptions = {
    expiresIn: "7d",
  };

  return jwt.sign(payload, secret, options);
}

// Verify JWT Token
export function verifyToken(token: string): AuthTokenPayload | null {
  try {
    const secret = getJWTSecret();

    const decoded = jwt.verify(token, secret);

    if (typeof decoded === "string") {
      return null;
    }

    if (
      typeof decoded.adminId !== "string" ||
      decoded.role !== "admin"
    ) {
      return null;
    }

    return decoded as AuthTokenPayload;
  } catch {
    return null;
  }
}

// Extract token from httpOnly cookie or Authorization Bearer header
export function getTokenFromRequest(request: NextRequest): string | null {
  const cookieToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value?.trim();
  if (cookieToken) {
    return cookieToken;
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken) {
      return bearerToken;
    }
  }

  return null;
}

// Require a valid authenticated admin on protected API routes
export function requireAdmin(
  request: NextRequest
):
  | { admin: AuthTokenPayload; error?: never }
  | { admin?: never; error: NextResponse } {
  const token = getTokenFromRequest(request);

  if (!token) {
    return {
      error: NextResponse.json(
        { success: false, message: "Unauthorized: Authentication required" },
        { status: 401 }
      ),
    };
  }

  const payload = verifyToken(token);

  if (!payload) {
    return {
      error: NextResponse.json(
        { success: false, message: "Unauthorized: Invalid or expired token" },
        { status: 401 }
      ),
    };
  }

  return { admin: payload };
}
