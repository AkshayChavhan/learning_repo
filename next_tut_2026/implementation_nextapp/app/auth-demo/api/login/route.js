import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

// Demo user database (in-memory for learning purposes)
const DEMO_USERS = {
  'admin@example.com': {
    id: '1',
    email: 'admin@example.com',
    password: 'admin123', // ⚠️ Demo only - never store plaintext in production!
    role: 'admin',
    name: 'Admin User',
  },
  'user@example.com': {
    id: '2',
    email: 'user@example.com',
    password: 'user123',
    role: 'user',
    name: 'Regular User',
  },
  'viewer@example.com': {
    id: '3',
    email: 'viewer@example.com',
    password: 'viewer123',
    role: 'viewer',
    name: 'Viewer User',
  },
};

const JWT_SECRET = process.env.JWT_SECRET || 'demo-secret-key-change-in-production';
const TOKEN_EXPIRY = '24h'; // 24 hours

// POST /auth-demo/api/login
export async function POST(request) {
  try {
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password required' },
        { status: 400 }
      );
    }

    // Find user by email
    const user = DEMO_USERS[email];

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Verify password (⚠️ Demo only - use bcrypt in production!)
    if (user.password !== password) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Create JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    );

    // Create response
    const response = NextResponse.json(
      {
        success: true,
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name,
        },
      },
      { status: 200 }
    );

    // Set token in httpOnly cookie
    response.cookies.set('token', token, {
      httpOnly: true,  // ✅ JS can't access
      secure: process.env.NODE_ENV === 'production', // ✅ HTTPS only in production
      sameSite: 'strict', // ✅ CSRF protection
      maxAge: 24 * 60 * 60, // 24 hours in seconds
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
