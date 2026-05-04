export function isPasswordValid(p) {
  return typeof p === 'string' && p.length >= 6 && /\d/.test(p);
}

/** @returns {'weak' | 'medium' | 'strong' | null} */
export function getPasswordStrength(p) {
  if (!p || p.length === 0) return null;
  const hasDigit = /\d/.test(p);
  const hasLower = /[a-z]/.test(p);
  const hasUpper = /[A-Z]/.test(p);
  const hasSpecial = /[^A-Za-z0-9]/.test(p);
  let score = 0;
  if (p.length >= 6) score += 1;
  if (hasDigit) score += 1;
  if (p.length >= 8) score += 1;
  if (hasLower && hasUpper) score += 1;
  if (hasSpecial) score += 1;
  if (p.length >= 12) score += 1;
  if (score <= 2) return 'weak';
  if (score <= 4) return 'medium';
  return 'strong';
}
