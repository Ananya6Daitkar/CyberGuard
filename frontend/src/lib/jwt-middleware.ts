import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'cyber-fraud-dashboard-secret-key';

export interface JWTPayload {
  userId: number;
  username: string;
  role: string;
  name: string;
  iat: number;
  exp: number;
}

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload;
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    // Check if token is blacklisted
    const { isTokenBlacklisted } = require('./token-blacklist');
    if (isTokenBlacklisted && isTokenBlacklisted(token)) {
      return null;
    }
    
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    
    // Check if token is expired
    const currentTime = Math.floor(Date.now() / 1000);
    if (decoded.exp < currentTime) {
      return null;
    }
    
    return decoded;
  } catch (error) {
    return null;
  }
}

export function extractTokenFromRequest(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  return authHeader.substring(7);
}

export function createAuthResponse(message: string, status: number = 401) {
  return NextResponse.json({ message }, { status });
}

export function withAuth(handler: (request: AuthenticatedRequest) => Promise<NextResponse>) {
  return async (request: NextRequest) => {
    const token = extractTokenFromRequest(request);
    
    if (!token) {
      return createAuthResponse('No token provided');
    }
    
    const user = verifyToken(token);
    
    if (!user) {
      return createAuthResponse('Invalid or expired token');
    }
    
    // Add user to request object
    const authenticatedRequest = request as AuthenticatedRequest;
    authenticatedRequest.user = user;
    
    return handler(authenticatedRequest);
  };
}

export function withAuthParams<T>(handler: (request: AuthenticatedRequest, context: T) => Promise<NextResponse>) {
  return async (request: NextRequest, context: T) => {
    const token = extractTokenFromRequest(request);
    
    if (!token) {
      return createAuthResponse('No token provided');
    }
    
    const user = verifyToken(token);
    
    if (!user) {
      return createAuthResponse('Invalid or expired token');
    }
    
    // Add user to request object
    const authenticatedRequest = request as AuthenticatedRequest;
    authenticatedRequest.user = user;
    
    return handler(authenticatedRequest, context);
  };
}

export function generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>, expiresIn: string = '24h'): string {
  return jwt.sign(payload as any, JWT_SECRET, { expiresIn } as any);
}

export function refreshToken(token: string): string | null {
  const decoded = verifyToken(token);
  
  if (!decoded) {
    return null;
  }
  
  // Check if token is close to expiry (within 1 hour)
  const currentTime = Math.floor(Date.now() / 1000);
  const timeUntilExpiry = decoded.exp - currentTime;
  
  if (timeUntilExpiry < 3600) { // Less than 1 hour
    return generateToken({
      userId: decoded.userId,
      username: decoded.username,
      role: decoded.role,
      name: decoded.name
    });
  }
  
  return token; // Return original token if not close to expiry
}