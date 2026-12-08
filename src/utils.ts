export const equalsIgnoreCase = (
  s1: string | null,
  s2: string | null,
): boolean => {
  return s1 != null && s2 != null && s1.toLowerCase() == s2.toLowerCase();
};
