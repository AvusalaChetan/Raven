import bcrypt from "bcryptjs";
import type {Request, RequestHandler, Response} from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {publicUser, sendUnauthorized} from "../utils/auth.response.js";
import {
  createAccessToken,
  createRefreshToken,
  hashToken,
  matchesRefreshToken,
  readRefreshToken,
  type AuthTokenPayload,
} from "../utils/auth.utils.js";
import {
  isDuplicateKeyError,
  isRecord,
  isValidEmail,
} from "../validators/auth.validator.js";

const passwordRounds = 12;
const refreshCookieName = "refreshToken";
const refreshCookieMaxAge = 7 * 24 * 60 * 60 * 1000;

function readCookie(req: Request, name: string): string | undefined {
  const cookies = req.headers.cookie?.split(";") ?? [];

  for (const cookie of cookies) {
    const separator = cookie.indexOf("=");
    if (separator < 0 || cookie.slice(0, separator).trim() !== name) continue;
    return cookie.slice(separator + 1).trim();
  }

  return undefined;
}

function setRefreshCookie(res: Response, token: string): void {
  res.cookie(refreshCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth/refresh",
    maxAge: refreshCookieMaxAge,
  });
}

export const postRegisterController: RequestHandler = async (req, res) => {
  const body: unknown = req.body;
  if (!isRecord(body)) {
    res.status(400).json({message: "Invalid registration details"});
    return;
  }

  const {email, displayName, password} = body;
  if (
    typeof email !== "string" ||
    !isValidEmail(email.trim()) ||
    typeof displayName !== "string" ||
    !displayName.trim() ||
    displayName.trim().length > 50 ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    res.status(400).json({
      message:
        "Provide a display name, valid email, and password between 8 and 72 bytes",
    });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({email: normalizedEmail})) {
    res.status(409).json({
      message: "User already exists with this email address.",
      errors: [
        {
          field: "email",
          message: "User already exists with this email address.",
        },
      ],
    });
    return;
  }

  const user = new User({
    email: normalizedEmail,
    displayName: displayName.trim(),
    passwordHash: await bcrypt.hash(password, passwordRounds),
  });
  const userId = user.id;
  const role = user.role ?? "user";
  const accessToken = createAccessToken({userId, role});
  const refreshToken = createRefreshToken({userId, role});
  user.refreshTokenHash = hashToken(refreshToken);

  try {
    await user.save();
  } catch (error) {
    if (isDuplicateKeyError(error as Error)) {
      res.status(409).json({
        message: "User already exists with this email address.",
        errors: [
          {
            field: "email",
            message: "User already exists with this email address.",
          },
        ],
      });
      return;
    }
    throw error;
  }

  setRefreshCookie(res, refreshToken);
  res.status(201).json({
    message: "User registered successfully!",
    data: {user: publicUser(user), accessToken},
  });
};

export const postLoginController: RequestHandler = async (req, res) => {
  const body: unknown = req.body;
  if (
    !isRecord(body) ||
    typeof body.email !== "string" ||
    typeof body.password !== "string"
  ) {
    res.status(400).json({message: "Provide an email and password"});
    return;
  }

  const email = body.email.trim().toLowerCase();
  const password = body.password;
  if (!isValidEmail(email) || Buffer.byteLength(password, "utf8") > 72) {
    res.status(400).json({message: "Invalid email or password"});
    return;
  }

  const user = await User.findOne({email}).select(
    "+passwordHash +refreshTokenHash",
  );
  if (
    !user?.passwordHash ||
    !(await bcrypt.compare(password, user.passwordHash))
  ) {
    res.status(401).json({message: "Invalid email or password"});
    return;
  }

  const role = user.role ?? "user";
  const accessToken = createAccessToken({userId: user.id, role});
  const refreshToken = createRefreshToken({userId: user.id, role});
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  setRefreshCookie(res, refreshToken);
  res.status(200).json({
    message: "User logged in successfully!",
    data: {user: publicUser(user), accessToken},
  });
};

export const postRefreshController: RequestHandler = async (req, res) => {
  const refreshToken = readCookie(req, refreshCookieName);
  if (!refreshToken) {
    sendUnauthorized(res, "Refresh token required.");
    return;
  }

  let claims: AuthTokenPayload;
  try {
    claims = readRefreshToken(refreshToken);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      sendUnauthorized(res);
      return;
    }
    throw error;
  }

  const user = await User.findById(claims.userId).select("+refreshTokenHash");
  if (!user || !matchesRefreshToken(user.refreshTokenHash, refreshToken)) {
    sendUnauthorized(res);
    return;
  }

  const role = user.role ?? "user";
  const accessToken = createAccessToken({userId: user.id, role});
  const newRefreshToken = createRefreshToken({userId: user.id, role});
  const previousHash = hashToken(refreshToken);
  const result = await User.updateOne(
    {_id: user._id, refreshTokenHash: previousHash},
    {$set: {refreshTokenHash: hashToken(newRefreshToken)}},
  );
  if (result.matchedCount !== 1) {
    sendUnauthorized(res);
    return;
  }

  setRefreshCookie(res, newRefreshToken);
  res.status(200).json({
    message: "Tokens rotated successfully!",
    data: {user: publicUser(user), accessToken},
  });
};

export const getMeController: RequestHandler = async (req, res) => {
  const userId = req.user?.userId;
  if (!userId) {
    res.status(401).json({message: "Authentication required"});
    return;
  }

  const user = await User.findById(userId);
  if (!user) {
    res.status(401).json({message: "Authentication required"});
    return;
  }

  res.status(200).json({
    message: "User data fetched successfully!",
    data: {user: publicUser(user)},
  });
};
