
import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
      };
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Access token is required.",
        },
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          code: "TOKEN_INVALID",
          message: "Access token is invalid.",
        },
      });
    }

    const payload = verifyAccessToken(token);

    if (!payload.userId || !payload.email) {
      return res.status(401).json({
        success: false,
        error: {
          code: "TOKEN_INVALID",
          message: "Access token payload is invalid.",
        },
      });
    }

    req.user = {
      userId: payload.userId,
      email: payload.email,
    };

    next();
  } catch {
    return res.status(401).json({
      success: false,
      error: {
        code: "TOKEN_INVALID",
        message: "Access token is invalid or expired.",
      },
    });
  }
};

