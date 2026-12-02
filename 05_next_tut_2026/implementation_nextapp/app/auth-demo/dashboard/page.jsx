import Link from 'next/link';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export const instant = false;

const JWT_SECRET = process.env.JWT_SECRET || 'demo-secret-key-change-in-production';

export default async function DashboardPage() {
  let user = null;
  let token = '';
  let error = '';

  try {
    const cookieStore = await cookies();
    token = cookieStore.get('token')?.value;

    if (!token) {
      return (
        <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
          <h1>❌ Not Authenticated</h1>
          <p>No token found. Please <Link href="/auth-demo/login">login first</Link>.</p>
        </div>
      );
    }

    // Verify JWT token signature
    user = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    error = err.message;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
        <h1>❌ Invalid Token</h1>
        <p style={{ color: 'red' }}>{error}</p>
        <p>Please <Link href="/auth-demo/login">login again</Link>.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>🎉 Dashboard</h1>

      <div style={{ backgroundColor: '#dfd', padding: '15px', borderRadius: '5px', marginBottom: '20px' }}>
        <h2>✅ Authentication Successful!</h2>
        <p>Your JWT token was verified. You have access to this page.</p>
      </div>

      <h2>Your Information</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <strong>Name:</strong>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{user.name}</code>
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <strong>Email:</strong>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{user.email}</code>
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <strong>Role:</strong>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{user.role === 'admin' ? '👑 Admin' : user.role === 'user' ? '👤 User' : '👁️ Viewer'}</code>
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <strong>User ID:</strong>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{user.userId}</code>
            </td>
          </tr>
          <tr>
            <td style={{ padding: '10px' }}>
              <strong>Token Expires:</strong>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{new Date(user.exp * 1000).toLocaleString()}</code>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>How This Works</h2>
      <ol>
        <li>You logged in and received a JWT token in an httpOnly cookie</li>
        <li>Middleware checked: "Do you have a token?" → YES → Allowed through</li>
        <li>Page verified token signature using JWT_SECRET</li>
        <li>Page extracted user data from token payload</li>
        <li>Page displays your information ✅</li>
      </ol>

      <h2>Try This</h2>
      <ul>
        <li>
          <Link href="/auth-demo/admin">Try visiting /admin</Link> {user.role === 'admin' ? ' — You can access it!' : ' — You will be blocked!'}
        </li>
        <li>
          <Link href="/auth-demo/token-info">View your JWT token</Link> (decoded payload)
        </li>
        <li>
          <Link href="/auth-demo/logout">Logout</Link> and try visiting /dashboard again
        </li>
      </ul>

      <h2>JWT Token Details</h2>
      <p>Your token has 3 parts:</p>
      <ul>
        <li>
          <strong>Header:</strong> Algorithm (HS256) and type (JWT)
        </li>
        <li>
          <strong>Payload:</strong> User data (userId, email, role, name, iat, exp)
        </li>
        <li>
          <strong>Signature:</strong> HMAC-SHA256(header + payload + SECRET_KEY) — proves token is real
        </li>
      </ul>
      <p>⚠️ Anyone can decode the payload, but only the server can create valid signatures.</p>

      <p style={{ marginTop: '30px' }}>
        <Link href="/auth-demo">← Back to Auth Demo</Link>
      </p>
    </div>
  );
}
