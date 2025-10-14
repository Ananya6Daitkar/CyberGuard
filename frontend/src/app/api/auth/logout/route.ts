import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractTokenFromRequest } from '@/lib/jwt-middleware';
import { addTokenToBlacklist } from '@/lib/token-blacklist';

export async function POST(request: NextRequest) {
  try {
    const token = extractTokenFromRequest(request);
    
    if (!token) {
      return NextResponse.json(
        { message: 'No token provided' },
        { status: 400 }
      );
    }

    const decoded = verifyToken(token);
    
    if (decoded) {
      // Add token to blacklist
      addTokenToBlacklist(token);
      
      // Log logout event
      console.log(`User logout: ${decoded.username} at ${new Date().toISOString()}`);
    }
    
    return NextResponse.json({
      message: 'Logout successful'
    });

  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}