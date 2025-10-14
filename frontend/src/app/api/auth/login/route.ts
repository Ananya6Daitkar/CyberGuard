import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { generateToken } from '@/lib/jwt-middleware';

// Demo user credentials (in production, this would be from a database)
const DEMO_USERS = [
  {
    id: 1,
    username: 'admin',
    password: 'demo123', // Plain text for demo - will be checked directly
    role: 'admin',
    name: 'System Administrator'
  },
  {
    id: 2,
    username: 'analyst',
    password: 'demo123', // Plain text for demo - will be checked directly
    role: 'analyst',
    name: 'Fraud Analyst'
  }
];

// Rate limiting storage (in production, use Redis or database)
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  if (realIP) {
    return realIP;
  }
  
  return 'unknown';
}

function isAccountLocked(identifier: string): boolean {
  const attempts = loginAttempts.get(identifier);
  
  if (!attempts) {
    return false;
  }
  
  const now = Date.now();
  const timeSinceLastAttempt = now - attempts.lastAttempt;
  
  // Reset attempts if lockout duration has passed
  if (timeSinceLastAttempt > LOCKOUT_DURATION) {
    loginAttempts.delete(identifier);
    return false;
  }
  
  return attempts.count >= MAX_LOGIN_ATTEMPTS;
}

function recordFailedAttempt(identifier: string): void {
  const now = Date.now();
  const attempts = loginAttempts.get(identifier);
  
  if (!attempts) {
    loginAttempts.set(identifier, { count: 1, lastAttempt: now });
  } else {
    loginAttempts.set(identifier, { 
      count: attempts.count + 1, 
      lastAttempt: now 
    });
  }
}

function clearFailedAttempts(identifier: string): void {
  loginAttempts.delete(identifier);
}

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();
    const clientIP = getClientIP(request);
    const identifier = `${username}:${clientIP}`;

    // Validate input
    if (!username || !password) {
      return NextResponse.json(
        { message: 'Username and password are required' },
        { status: 400 }
      );
    }

    // Check if account is locked
    if (isAccountLocked(identifier)) {
      return NextResponse.json(
        { 
          message: 'Account temporarily locked due to too many failed attempts. Please try again later.',
          lockoutDuration: LOCKOUT_DURATION / 1000 / 60 // minutes
        },
        { status: 429 }
      );
    }

    // Find user
    const user = DEMO_USERS.find(u => u.username === username);
    if (!user) {
      recordFailedAttempt(identifier);
      return NextResponse.json(
        { message: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Verify password (simplified for demo)
    const isValidPassword = password === user.password;
    if (!isValidPassword) {
      recordFailedAttempt(identifier);
      return NextResponse.json(
        { message: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Clear failed attempts on successful login
    clearFailedAttempts(identifier);

    // Generate JWT token with shorter expiry for security
    const token = generateToken({
      userId: user.id,
      username: user.username,
      role: user.role,
      name: user.name
    }, '2h'); // 2 hour session timeout

    // Log successful login (in production, use proper logging)
    console.log(`Successful login: ${username} from ${clientIP} at ${new Date().toISOString()}`);

    return NextResponse.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name
      },
      expiresIn: 7200 // 2 hours in seconds
    });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}