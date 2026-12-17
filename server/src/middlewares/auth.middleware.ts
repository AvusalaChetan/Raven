import type {RequestHandler} from "express";
import jwt from "jsonwebtoken";
import {readMe} from "../utils/auth.utils.js";

export const requireAuth: RequestHandler = (req, res, next) => {
  const match = req.get("authorization")?.match(/^Bearer\s+(\S+)$/i);
  const accessToken = match?.[1];

  if (!accessToken) {
    res.status(401).json({message: "Access token required"});
    return;
  }

  try {
    req.user = readMe(accessToken);
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({message: "Invalid or expired access token"});
      return;
    }
    next(error);
  }
};
