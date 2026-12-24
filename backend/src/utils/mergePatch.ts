const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Applies RFC 7396 JSON Merge Patch semantics:
 * - Unspecified properties remain unchanged.
 * - Properties set to null are removed.
 * - Arrays and primitives replace the target value.
 */
export const applyMergePatch = (
  target: unknown,
  patch: unknown
): unknown => {
  if (!isPlainObject(patch)) {
    return patch;
  }

  const base: Record<string, unknown> = isPlainObject(target)
    ? { ...target }
    : {};

  for (const [key, value] of Object.entries(patch)) {
    if (value === null) {
      delete base[key];
    } else if (isPlainObject(value)) {
      base[key] = applyMergePatch(base[key], value);
    } else {
      base[key] = value;
    }
  }

  return base;
};
