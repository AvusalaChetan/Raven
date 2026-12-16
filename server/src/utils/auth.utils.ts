import jwt from "jsonwebtoken"
import config from "../config/config.js"
import type { UserRole } from "../models/User.js"

export interface AuthTokenPayload {
    userId: string
    role: UserRole
    tokenType: "access" | "refresh"
}

interface TokenInput {
    userId: string
    role: UserRole
}

export const createAccessToken = ({ userId, role }: TokenInput): string =>
    jwt.sign(
        { userId, role, tokenType: "access" },
        config.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m", algorithm: "HS256" }
    )

export const createRefreshToken = ({ userId, role }: TokenInput): string =>
    jwt.sign(
        { userId, role, tokenType: "refresh" },
        config.REFRESH_TOKEN_SECRET,
        { expiresIn: "7d", algorithm: "HS256" }
    )

function readToken(
    token: string,
    secret: string,
    tokenType: AuthTokenPayload["tokenType"]
): AuthTokenPayload {
    const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] })
    if (
        typeof decoded === "string" ||
        typeof decoded.userId !== "string" ||
        (decoded.role !== "user" && decoded.role !== "admin") ||
        decoded.tokenType !== tokenType
    ) {
        throw new jwt.JsonWebTokenError("Invalid token payload")
    }

    return {
        userId: decoded.userId,
        role: decoded.role,
        tokenType
    }
}

export const readRefreshToken = (refreshToken: string): AuthTokenPayload =>
    readToken(refreshToken, config.REFRESH_TOKEN_SECRET, "refresh")

export const readMe = (accessToken: string): AuthTokenPayload =>
    readToken(accessToken, config.ACCESS_TOKEN_SECRET, "access")