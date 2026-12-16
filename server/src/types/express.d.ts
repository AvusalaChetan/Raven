import type { AuthTokenPayload } from "../utils/auth.utils.ts";

declare global {
  namespace Express {
    interface Request {
      user?: AuthTokenPayload;
    }
  }
}

export {};
