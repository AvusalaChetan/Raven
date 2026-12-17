import type {Response} from "express";

export function publicUser(user: {
  id: string;
  displayName: string;
  email: string;
}) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
  };
}

export function sendUnauthorized(
  res: Response,
  message = "Invalid or expired refresh token",
): void {
  res.status(401).json({message});
}
