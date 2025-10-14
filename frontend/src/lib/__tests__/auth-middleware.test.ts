import jwt from 'jsonwebtoken';
import { verifyToken, getTokenFromRequest, isTokenExpired, authUtils, AuthToken } from '../auth';

// Mock jwt
jest.mock('jsonwebtoken');
const mockedJwt = jwt as jest.Mocked<typeof jwt>;

const JWT_SECRET = 'test-secret-key';

describe('Authentication Middleware Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Clear localStorage mock
    (global.localStorage.getItem as jest.Mock).mockClear();
    (global.localStorage.setItem as jest.Mock).mockClear();
    (global.localStorage.removeItem as jest.Mock).mockClear();
  });

  describe('JWT Token Validation', () => {
    it('should validate JWT token signature correctly', () => {
      const validToken: AuthToken = {
        userId: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };

      mockedJwt.verify.mockReturnValue(validToken);

      const result = verifyToken('valid-jwt-token');

      expect(mockedJwt.verify).toHaveBeenCalledWith('valid-jwt-token', JWT_SECRET);
      expect(result).toEqual(validToken);
    });

    it('should reject token with invalid signature', () => {
      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.JsonWebTokenError('invalid signature');
      });

      const result = verifyToken('invalid-signature-token');

      expect(result).toBeNull();
    });

    it('should reject expired tokens', () => {
      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.TokenExpiredError('jwt expired', new Date());
      });

      const result = verifyToken('expired-token');

      expect(result).toBeNull();
    });

    it('should reject malformed tokens', () => {
      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.JsonWebTokenError('jwt malformed');
      });

      const result = verifyToken('malformed-token');

      expect(result).toBeNull();
    });
  });

  describe('Request Token Extraction', () => {
    it('should extract Bearer token from Authorization header', () => {
      const mockRequest = {
        headers: {
          get: jest.fn().mockReturnValue('Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9')
        }
      } as unknown as Request;

      const result = getTokenFromRequest(mockRequest);

      expect(mockRequest.headers.get).toHaveBeenCalledWith('authorization');
      expect(result).toBe('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');
    });

    it('should handle missing Authorization header', () => {
      const mockRequest = {
        headers: {
          get: jest.fn().mockReturnValue(null)
        }
      } as unknown as Request;

      const result = getTokenFromRequest(mockRequest);

      expect(result).toBeNull();
    });

    it('should handle non-Bearer authorization schemes', () => {
      const mockRequest = {
        headers: {
          get: jest.fn().mockReturnValue('Basic dXNlcjpwYXNz')
        }
      } as unknown as Request;

      const result = getTokenFromRequest(mockRequest);

      expect(result).toBeNull();
    });

    it('should handle malformed Bearer header', () => {
      const mockRequest = {
        headers: {
          get: jest.fn().mockReturnValue('Bearer')
        }
      } as unknown as Request;

      const result = getTokenFromRequest(mockRequest);

      expect(result).toBeNull();
    });
  });

  describe('Token Expiration Validation', () => {
    it('should correctly identify non-expired tokens', () => {
      const futureTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const validToken: AuthToken = {
        userId: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator',
        iat: Math.floor(Date.now() / 1000),
        exp: futureTime
      };

      const result = isTokenExpired(validToken);

      expect(result).toBe(false);
    });

    it('should correctly identify expired tokens', () => {
      const pastTime = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      const expiredToken: AuthToken = {
        userId: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator',
        iat: Math.floor(Date.now() / 1000) - 7200,
        exp: pastTime
      };

      const result = isTokenExpired(expiredToken);

      expect(result).toBe(true);
    });

    it('should handle edge case of token expiring exactly now', () => {
      const currentTime = Math.floor(Date.now() / 1000);
      const tokenExpiringNow: AuthToken = {
        userId: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator',
        iat: currentTime - 3600,
        exp: currentTime
      };

      // Mock Date.now to return exact expiration time
      const originalDateNow = Date.now;
      Date.now = jest.fn(() => currentTime * 1000);

      const result = isTokenExpired(tokenExpiringNow);

      expect(result).toBe(true);

      // Restore Date.now
      Date.now = originalDateNow;
    });
  });

  describe('Session Management', () => {
    it('should manage user session correctly with valid token', () => {
      const validToken = {
        userId: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };

      (global.localStorage.getItem as jest.Mock).mockReturnValue('valid-token');
      mockedJwt.decode.mockReturnValue(validToken);

      // Test authentication check
      const isAuthenticated = authUtils.isAuthenticated();
      expect(isAuthenticated).toBe(true);

      // Test user data retrieval
      const user = authUtils.getUser();
      expect(user).toEqual({
        id: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator'
      });
    });

    it('should handle session with expired token', () => {
      const expiredToken = {
        userId: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator',
        iat: Math.floor(Date.now() / 1000) - 7200,
        exp: Math.floor(Date.now() / 1000) - 3600 // 1 hour ago
      };

      (global.localStorage.getItem as jest.Mock).mockReturnValue('expired-token');
      mockedJwt.decode.mockReturnValue(expiredToken);

      // Test authentication check with expired token
      const isAuthenticated = authUtils.isAuthenticated();
      expect(isAuthenticated).toBe(false);

      // Test user data retrieval with expired token
      const user = authUtils.getUser();
      expect(user).toBeNull();
    });

    it('should handle session without token', () => {
      (global.localStorage.getItem as jest.Mock).mockReturnValue(null);

      // Test authentication check without token
      const isAuthenticated = authUtils.isAuthenticated();
      expect(isAuthenticated).toBe(false);

      // Test user data retrieval without token
      const user = authUtils.getUser();
      expect(user).toBeNull();
    });

    it('should handle session with malformed token', () => {
      (global.localStorage.getItem as jest.Mock).mockReturnValue('malformed-token');
      mockedJwt.decode.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Test authentication check with malformed token
      const isAuthenticated = authUtils.isAuthenticated();
      expect(isAuthenticated).toBe(false);

      // Test user data retrieval with malformed token
      const user = authUtils.getUser();
      expect(user).toBeNull();
    });
  });

  describe('Login/Logout Flow Functionality', () => {
    it('should handle complete login flow', () => {
      const token = 'new-session-token';
      const validTokenData = {
        userId: 2,
        username: 'analyst',
        role: 'analyst',
        name: 'Fraud Analyst',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };

      // Simulate login - token is stored
      authUtils.setToken(token);
      expect(global.localStorage.setItem).toHaveBeenCalledWith('token', token);

      // Mock token retrieval and decoding for session validation
      (global.localStorage.getItem as jest.Mock).mockReturnValue(token);
      mockedJwt.decode.mockReturnValue(validTokenData);

      // Verify session is valid after login
      const isAuthenticated = authUtils.isAuthenticated();
      expect(isAuthenticated).toBe(true);

      const user = authUtils.getUser();
      expect(user).toEqual({
        id: 2,
        username: 'analyst',
        role: 'analyst',
        name: 'Fraud Analyst'
      });
    });

    it('should handle complete logout flow', () => {
      // Setup initial authenticated state
      const token = 'session-token';
      (global.localStorage.getItem as jest.Mock).mockReturnValue(token);

      // Simulate logout - token is removed
      authUtils.removeToken();
      expect(global.localStorage.removeItem).toHaveBeenCalledWith('token');

      // Mock token retrieval to return null after logout
      (global.localStorage.getItem as jest.Mock).mockReturnValue(null);

      // Verify session is invalid after logout
      const isAuthenticated = authUtils.isAuthenticated();
      expect(isAuthenticated).toBe(false);

      const user = authUtils.getUser();
      expect(user).toBeNull();
    });

    it('should handle multiple login attempts with different users', () => {
      // First login as admin
      const adminToken = 'admin-token';
      const adminTokenData = {
        userId: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };

      authUtils.setToken(adminToken);
      (global.localStorage.getItem as jest.Mock).mockReturnValue(adminToken);
      mockedJwt.decode.mockReturnValue(adminTokenData);

      let user = authUtils.getUser();
      expect(user?.username).toBe('admin');
      expect(user?.role).toBe('admin');

      // Second login as analyst (token replacement)
      const analystToken = 'analyst-token';
      const analystTokenData = {
        userId: 2,
        username: 'analyst',
        role: 'analyst',
        name: 'Fraud Analyst',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };

      authUtils.setToken(analystToken);
      (global.localStorage.getItem as jest.Mock).mockReturnValue(analystToken);
      mockedJwt.decode.mockReturnValue(analystTokenData);

      user = authUtils.getUser();
      expect(user?.username).toBe('analyst');
      expect(user?.role).toBe('analyst');

      // Verify both tokens were stored (second overwrites first)
      expect(global.localStorage.setItem).toHaveBeenCalledTimes(2);
      expect(global.localStorage.setItem).toHaveBeenNthCalledWith(1, 'token', adminToken);
      expect(global.localStorage.setItem).toHaveBeenNthCalledWith(2, 'token', analystToken);
    });
  });

  describe('Security Edge Cases', () => {
    it('should handle token with missing required fields', () => {
      const incompleteToken = {
        userId: 1,
        // missing username, role, name
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };

      (global.localStorage.getItem as jest.Mock).mockReturnValue('incomplete-token');
      mockedJwt.decode.mockReturnValue(incompleteToken);

      const user = authUtils.getUser();
      expect(user).toEqual({
        id: 1,
        username: undefined,
        role: undefined,
        name: undefined
      });
    });

    it('should handle concurrent token operations', () => {
      // Simulate rapid token operations
      authUtils.setToken('token1');
      authUtils.setToken('token2');
      authUtils.removeToken();
      authUtils.setToken('token3');

      expect(global.localStorage.setItem).toHaveBeenCalledTimes(3);
      expect(global.localStorage.removeItem).toHaveBeenCalledTimes(1);
      expect(global.localStorage.setItem).toHaveBeenLastCalledWith('token', 'token3');
    });

    it('should handle localStorage errors gracefully', () => {
      // Mock localStorage to throw errors
      (global.localStorage.getItem as jest.Mock).mockImplementation(() => {
        throw new Error('localStorage not available');
      });

      // Should not throw errors, should return null/false
      expect(() => {
        const token = authUtils.getToken();
        expect(token).toBeNull();
      }).not.toThrow();

      expect(() => {
        const isAuth = authUtils.isAuthenticated();
        expect(isAuth).toBe(false);
      }).not.toThrow();

      expect(() => {
        const user = authUtils.getUser();
        expect(user).toBeNull();
      }).not.toThrow();
    });
  });
});