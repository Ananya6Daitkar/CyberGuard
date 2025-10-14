import jwt from 'jsonwebtoken';
import { verifyToken, getTokenFromRequest, isTokenExpired, authUtils, AuthToken } from '../auth';

// Mock jwt
jest.mock('jsonwebtoken');
const mockedJwt = jwt as jest.Mocked<typeof jwt>;

const JWT_SECRET = 'test-secret-key';

describe('Auth Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Clear localStorage mock
    (global.localStorage.getItem as jest.Mock).mockClear();
    (global.localStorage.setItem as jest.Mock).mockClear();
    (global.localStorage.removeItem as jest.Mock).mockClear();
  });

  describe('verifyToken', () => {
    it('should return decoded token when valid', () => {
      const mockToken: AuthToken = {
        userId: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600
      };

      mockedJwt.verify.mockReturnValue(mockToken);

      const result = verifyToken('valid-token');

      expect(mockedJwt.verify).toHaveBeenCalledWith('valid-token', JWT_SECRET);
      expect(result).toEqual(mockToken);
    });

    it('should return null when token is invalid', () => {
      mockedJwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      const result = verifyToken('invalid-token');

      expect(result).toBeNull();
    });

    it('should return null when jwt.verify throws an error', () => {
      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.JsonWebTokenError('jwt malformed');
      });

      const result = verifyToken('malformed-token');

      expect(result).toBeNull();
    });
  });

  describe('getTokenFromRequest', () => {
    it('should extract token from Authorization header', () => {
      const mockRequest = {
        headers: {
          get: jest.fn().mockReturnValue('Bearer valid-token-123')
        }
      } as unknown as Request;

      const result = getTokenFromRequest(mockRequest);

      expect(mockRequest.headers.get).toHaveBeenCalledWith('authorization');
      expect(result).toBe('valid-token-123');
    });

    it('should return null when no Authorization header', () => {
      const mockRequest = {
        headers: {
          get: jest.fn().mockReturnValue(null)
        }
      } as unknown as Request;

      const result = getTokenFromRequest(mockRequest);

      expect(result).toBeNull();
    });

    it('should return null when Authorization header does not start with Bearer', () => {
      const mockRequest = {
        headers: {
          get: jest.fn().mockReturnValue('Basic some-token')
        }
      } as unknown as Request;

      const result = getTokenFromRequest(mockRequest);

      expect(result).toBeNull();
    });

    it('should return null when Authorization header is just "Bearer"', () => {
      const mockRequest = {
        headers: {
          get: jest.fn().mockReturnValue('Bearer')
        }
      } as unknown as Request;

      const result = getTokenFromRequest(mockRequest);

      expect(result).toBeNull();
    });
  });

  describe('isTokenExpired', () => {
    it('should return false when token is not expired', () => {
      const futureTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const mockToken: AuthToken = {
        userId: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator',
        iat: Math.floor(Date.now() / 1000),
        exp: futureTime
      };

      const result = isTokenExpired(mockToken);

      expect(result).toBe(false);
    });

    it('should return true when token is expired', () => {
      const pastTime = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      const mockToken: AuthToken = {
        userId: 1,
        username: 'admin',
        role: 'admin',
        name: 'System Administrator',
        iat: Math.floor(Date.now() / 1000) - 7200,
        exp: pastTime
      };

      const result = isTokenExpired(mockToken);

      expect(result).toBe(true);
    });

    it('should return true when token expires exactly now', () => {
      const currentTime = Math.floor(Date.now() / 1000);
      const mockToken: AuthToken = {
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

      const result = isTokenExpired(mockToken);

      expect(result).toBe(true);

      // Restore Date.now
      Date.now = originalDateNow;
    });
  });

  describe('authUtils', () => {
    describe('getToken', () => {
      it('should return token from localStorage', () => {
        (global.localStorage.getItem as jest.Mock).mockReturnValue('stored-token');

        const result = authUtils.getToken();

        expect(global.localStorage.getItem).toHaveBeenCalledWith('token');
        expect(result).toBe('stored-token');
      });

      it('should return null when no token in localStorage', () => {
        (global.localStorage.getItem as jest.Mock).mockReturnValue(null);

        const result = authUtils.getToken();

        expect(result).toBeNull();
      });
    });

    describe('setToken', () => {
      it('should store token in localStorage', () => {
        authUtils.setToken('new-token');

        expect(global.localStorage.setItem).toHaveBeenCalledWith('token', 'new-token');
      });
    });

    describe('removeToken', () => {
      it('should remove token from localStorage', () => {
        authUtils.removeToken();

        expect(global.localStorage.removeItem).toHaveBeenCalledWith('token');
      });
    });

    describe('isAuthenticated', () => {
      it('should return true when valid token exists', () => {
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

        const result = authUtils.isAuthenticated();

        expect(result).toBe(true);
      });

      it('should return false when no token exists', () => {
        (global.localStorage.getItem as jest.Mock).mockReturnValue(null);

        const result = authUtils.isAuthenticated();

        expect(result).toBe(false);
      });

      it('should return false when token is expired', () => {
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

        const result = authUtils.isAuthenticated();

        expect(result).toBe(false);
      });

      it('should return false when token decode throws error', () => {
        (global.localStorage.getItem as jest.Mock).mockReturnValue('invalid-token');
        mockedJwt.decode.mockImplementation(() => {
          throw new Error('Invalid token');
        });

        const result = authUtils.isAuthenticated();

        expect(result).toBe(false);
      });
    });

    describe('getUser', () => {
      it('should return user data when valid token exists', () => {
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

        const result = authUtils.getUser();

        expect(result).toEqual({
          id: 1,
          username: 'admin',
          role: 'admin',
          name: 'System Administrator'
        });
      });

      it('should return null when no token exists', () => {
        (global.localStorage.getItem as jest.Mock).mockReturnValue(null);

        const result = authUtils.getUser();

        expect(result).toBeNull();
      });

      it('should return null when token is expired', () => {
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

        const result = authUtils.getUser();

        expect(result).toBeNull();
      });

      it('should return null when token decode throws error', () => {
        (global.localStorage.getItem as jest.Mock).mockReturnValue('invalid-token');
        mockedJwt.decode.mockImplementation(() => {
          throw new Error('Invalid token');
        });

        const result = authUtils.getUser();

        expect(result).toBeNull();
      });
    });
  });
});