
import { createHash, randomBytes } from "crypto";

export const generateRefreshToken = (): string => {
  return randomBytes(64).toString("hex");
};

export const hashRefreshToken = (token: string): string => {
  return createHash("sha256")
    .update(token)
    .digest("hex");
};

export const getRefreshTokenExpiry = (): Date => {
  const expiryDays = Number(
    process.env.REFRESH_TOKEN_EXPIRES_DAYS || 7
  );

  return new Date(
    Date.now() + expiryDays * 24 * 60 * 60 * 1000
  );
};

