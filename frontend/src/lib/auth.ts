import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'cyber-fraud-dashboard-secret-key';

export interface User {
  id: number;
  username: string;
  role: string;
  name: string;
}

export interface AuthToken {
  userId: number;
  username: string;
  role: string;
  name: string;
  iat: number;
  exp: number;
}

export function verifyToken(token: string): AuthToken | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthToken;
  } catch (error) {
    return null;
  }
}

export function getTokenFromRequest(request: Request): string | null {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  return authHeader.substring(7);
}

export function isTokenExpired(token: AuthToken): boolean {
  return Date.now() >= token.exp * 1000;
}

// Client-side auth utilities
export const authUtils = {
  getToken: () => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem('token');
      } catch {
        return null;
      }
    }
    return null;
  },

  setToken: (token: string) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('token', token);
      } catch {
        // Silently fail if localStorage is not available
      }
    }
  },

  removeToken: () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('token');
      } catch {
        // Silently fail if localStorage is not available
      }
    }
  },

  isAuthenticated: () => {
    const token = authUtils.getToken();
    if (!token) return false;

    try {
      const decoded = jwt.decode(token) as AuthToken;
      return decoded && !isTokenExpired(decoded);
    } catch {
      return false;
    }
  },

  getUser: (): User | null => {
    const token = authUtils.getToken();
    if (!token) return null;

    try {
      const decoded = jwt.decode(token) as AuthToken;
      if (decoded && !isTokenExpired(decoded)) {
        return {
          id: decoded.userId,
          username: decoded.username,
          role: decoded.role,
          name: decoded.name
        };
      }
    } catch {
      return null;
    }
    
    return null;
  }
};