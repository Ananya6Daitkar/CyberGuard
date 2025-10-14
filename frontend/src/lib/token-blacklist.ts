import { verifyToken } from './jwt-middleware';

// Token blacklist storage (in production, use Redis or database)
const blacklistedTokens = new Set<string>();

// Clean up expired tokens periodically
setInterval(() => {
  const now = Math.floor(Date.now() / 1000);
  blacklistedTokens.forEach((token) => {
    try {
      const decoded = verifyToken(token);
      if (!decoded || decoded.exp < now) {
        blacklistedTokens.delete(token);
      }
    } catch {
      blacklistedTokens.delete(token);
    }
  });
}, 60 * 60 * 1000); // Clean up every hour

export function isTokenBlacklisted(token: string): boolean {
  return blacklistedTokens.has(token);
}

export function addTokenToBlacklist(token: string): void {
  blacklistedTokens.add(token);
}

export function getBlacklistedTokensCount(): number {
  return blacklistedTokens.size;
}