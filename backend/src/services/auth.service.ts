
import { randomUUID } from "crypto";
import { prisma } from "../lib/prisma";
import {
  hashPassword,
  verifyPassword,
} from "../utils/password";
import {
  generateAccessToken,
} from "../utils/jwt";
import {
  generateRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiry,
} from "../utils/refreshToken";

export class AuthError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "AuthError";
  }
}

const publicUser = (user: {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
});

const createSession = (user: {
  id: string;
  email: string;
}) => ({
  accessToken: generateAccessToken(user.id, user.email),
  expiresIn: 900,
});

const isUniqueConstraintError = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === "P2002";

export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new AuthError(
      "EMAIL_ALREADY_EXISTS",
      409,
      "An account with this email already exists."
    );
  }

  const passwordHash = await hashPassword(password);

  let user;

  try {
    user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new AuthError(
        "EMAIL_ALREADY_EXISTS",
        409,
        "An account with this email already exists."
      );
    }
    throw error;
  }

  const refreshToken = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashRefreshToken(refreshToken),
      tokenFamilyId: randomUUID(),
      expiresAt: getRefreshTokenExpiry(),
    },
  });

  return {
    user: publicUser(user),
    ...createSession(user),
    refreshToken,
  };
};

export const loginUser = async (
  email: string,
  password: string
) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new AuthError(
      "INVALID_CREDENTIALS",
      401,
      "Email or password is incorrect."
    );
  }

  const refreshToken = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashRefreshToken(refreshToken),
      tokenFamilyId: randomUUID(),
      expiresAt: getRefreshTokenExpiry(),
    },
  });

  return {
    user: publicUser(user),
    ...createSession(user),
    refreshToken,
  };
};

export const refreshSession = async (rawToken: string) => {
  if (!rawToken) {
    throw new AuthError(
      "REFRESH_TOKEN_INVALID",
      401,
      "Refresh token is missing."
    );
  }

  const tokenHash = hashRefreshToken(rawToken);
  const newRefreshToken = generateRefreshToken();
  const newTokenHash = hashRefreshToken(newRefreshToken);

  const result = await prisma.$transaction(async (tx) => {
    const storedToken = await tx.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!storedToken) {
      throw new AuthError(
        "REFRESH_TOKEN_INVALID",
        401,
        "Refresh token is invalid."
      );
    }

    if (storedToken.revokedAt) {
      await tx.refreshToken.updateMany({
        where: {
          tokenFamilyId: storedToken.tokenFamilyId,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });

      return { status: "reused" as const };
    }

    if (storedToken.expiresAt <= new Date()) {
      throw new AuthError(
        "REFRESH_TOKEN_INVALID",
        401,
        "Refresh token has expired."
      );
    }

    const consumed = await tx.refreshToken.updateMany({
      where: {
        id: storedToken.id,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: {
        revokedAt: new Date(),
      },
    });

    if (consumed.count !== 1) {
      await tx.refreshToken.updateMany({
        where: {
          tokenFamilyId: storedToken.tokenFamilyId,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });

      return { status: "reused" as const };
    }

    await tx.refreshToken.create({
      data: {
        userId: storedToken.userId,
        tokenHash: newTokenHash,
        tokenFamilyId: storedToken.tokenFamilyId,
        expiresAt: getRefreshTokenExpiry(),
      },
    });

    return { status: "ok" as const, user: storedToken.user };
  });

  if (result.status === "reused") {
    throw new AuthError(
      "REFRESH_TOKEN_REUSED",
      401,
      "Refresh token reuse detected. Please log in again."
    );
  }

  return {
    ...createSession(result.user),
    refreshToken: newRefreshToken,
  };
};

export const logoutUser = async (rawToken?: string) => {
  if (rawToken) {
    await prisma.refreshToken.updateMany({
      where: {
        tokenHash: hashRefreshToken(rawToken),
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  return { loggedOut: true };
};

export const getCurrentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
    },
  });

  if (!user) {
    throw new AuthError(
      "USER_NOT_FOUND",
      404,
      "User not found."
    );
  }

  return user;
};

