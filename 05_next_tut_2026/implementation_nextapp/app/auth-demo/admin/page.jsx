import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import jwt from 'jsonwebtoken';

export const instant = false;

const JWT_SECRET = process.env.JWT_SECRET || 'demo-secret-key-change-in-production';

export default async function AdminPage() {
  let user = null;
  let error = '';

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      redirect('/auth-demo/login?from=/auth-demo/admin');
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

  // Check role - only admins allowed
  if (user.role !== 'admin') {
    redirect('/auth-demo/unauthorized');
  }

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>👑 Admin Panel</h1>

      <div style={{ backgroundColor: '#dfd', padding: '15px', borderRadius: '5px', marginBottom: '20px' }}>
        <h2>✅ Admin Access Granted!</h2>
        <p>Your role is <strong>admin</strong>. You have full access.</p>
      </div>

      <h2>How Role-Based Access Control Works</h2>
      <ol>
        <li>User logs in as admin</li>
        <li>JWT token created with <code>role: "admin"</code></li>
        <li>Middleware quick-checks role (decoded, not verified)</li>
        <li>Page verifies token signature</li>
        <li>Page checks: <code>if (user.role !== 'admin') redirect(...)</code></li>
        <li>Only admins see this page ✅</li>
      </ol>

      <h2>Your Admin Information</h2>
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
              <code>👑 {user.role}</code>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Admin Actions</h2>
      <ul>
        <li>✅ View dashboard</li>
        <li>✅ Access admin panel</li>
        <li>✅ Manage users</li>
        <li>✅ View analytics</li>
      </ul>

      <h2>Try This</h2>
      <ul>
        <li>
          <Link href="/auth-demo/logout">Logout</Link> and login as a non-admin user
        </li>
        <li>Try visiting /admin again — you'll be redirected to unauthorized page ❌</li>
      </ul>

      <p style={{ marginTop: '30px' }}>
        <Link href="/auth-demo">← Back to Auth Demo</Link>
      </p>
    </div>
  );
}
