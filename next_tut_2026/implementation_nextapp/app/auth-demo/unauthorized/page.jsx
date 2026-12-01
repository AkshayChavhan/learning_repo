import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>❌ Access Denied</h1>

      <div style={{ backgroundColor: '#fcc', padding: '15px', borderRadius: '5px', marginBottom: '20px' }}>
        <h2>Unauthorized</h2>
        <p>Your role doesn't have permission to access this page.</p>
      </div>

      <h2>What Happened</h2>
      <ol>
        <li>You tried to visit a restricted page (e.g., /admin)</li>
        <li>Middleware checked: "Do you have a token?" → YES</li>
        <li>Middleware checked: "Is your role admin?" → NO</li>
        <li>Middleware redirected you to /unauthorized ❌</li>
      </ol>

      <h2>How to Gain Access</h2>
      <p>You need to login with an account that has the required role:</p>
      <ul>
        <li>Admin role for /admin pages</li>
        <li>User role for /dashboard and other user pages</li>
      </ul>

      <h2>Try This</h2>
      <ul>
        <li>
          <Link href="/auth-demo/logout">Logout</Link>
        </li>
        <li>
          <Link href="/auth-demo/login">Login as admin</Link> (admin@example.com / admin123)
        </li>
        <li>
          <Link href="/auth-demo/admin">Try /admin again</Link> — you'll have access!
        </li>
      </ul>

      <h2>Role Hierarchy</h2>
      <table style={{ width: '100%', marginTop: '15px', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
            <th style={{ textAlign: 'left', padding: '10px' }}>Role</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Can Access</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>👑 Admin</td>
            <td style={{ padding: '10px' }}>/admin, /dashboard</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>👤 User</td>
            <td style={{ padding: '10px' }}>/dashboard</td>
          </tr>
          <tr>
            <td style={{ padding: '10px' }}>👁️ Viewer</td>
            <td style={{ padding: '10px' }}>/dashboard (read-only)</td>
          </tr>
        </tbody>
      </table>

      <p style={{ marginTop: '30px' }}>
        <Link href="/auth-demo">← Back to Auth Demo</Link>
      </p>
    </div>
  );
}
