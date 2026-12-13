
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

if (!JWT_ACCESS_SECRET) {
  throw new Error("JWT_ACCESS_SECRET is missing from environment variables");
}

export interface AccessTokenPayload extends JwtPayload {
  userId: string;
  email: string;
}

export const generateAccessToken = (
  userId: string,
  email: string
): string => {
  return jwt.sign(
    { userId, email },
    JWT_ACCESS_SECRET,
    { expiresIn: "15m" } as SignOptions
  );
};

export const verifyAccessToken = (
  token: string
): AccessTokenPayload => {
  return jwt.verify(
    token,
    JWT_ACCESS_SECRET
  ) as AccessTokenPayload;
};

