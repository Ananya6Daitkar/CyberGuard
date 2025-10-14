import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractTokenFromRequest, refreshToken } from '@/lib/jwt-middleware';

export async function GET(request: NextRequest) {
  try {
    const token = extractTokenFromRequest(request);
    
    if (!token) {
      return NextResponse.json(
        { message: 'No token provided' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { message: 'Invalid or expired token' },
        { status: 401 }
      );
    }
    
    // Check if token needs refresh
    const newToken = refreshToken(token);
    const response = {
      user: {
        id: decoded.userId,
        username: decoded.username,
        role: decoded.role,
        name: decoded.name
      },
      tokenExpiry: decoded.exp
    };

    // If token was refreshed, include new token
    if (newToken && newToken !== token) {
      return NextResponse.json({
        ...response,
        token: newToken,
        refreshed: true
      });
    }

    return NextResponse.json(response);

  } catch (error) {
    console.error('Session validation error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST endpoint for explicit token refresh
export async function POST(request: NextRequest) {
  try {
    const token = extractTokenFromRequest(request);
    
    if (!token) {
      return NextResponse.json(
        { message: 'No token provided' },
        { status: 401 }
      );
    }

    const newToken = refreshToken(token);
    
    if (!newToken) {
      return NextResponse.json(
        { message: 'Unable to refresh token' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(newToken);
    
    if (!decoded) {
      return NextResponse.json(
        { message: 'Token refresh failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Token refreshed successfully',
      token: newToken,
      user: {
        id: decoded.userId,
        username: decoded.username,
        role: decoded.role,
        name: decoded.name
      },
      expiresIn: decoded.exp - Math.floor(Date.now() / 1000)
    });

  } catch (error) {
    console.error('Token refresh error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}