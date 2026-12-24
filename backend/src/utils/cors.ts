export const getAllowedOrigins = (): string[] => {
  const raw = process.env.CLIENT_ORIGIN || "http://localhost:3000";
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const corsOptions = {
  origin: getAllowedOrigins(),
  credentials: true,
};
