import Link from "next/link";

// Authentication demo overview page

export default function AuthDemoPage() {
  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>🔐 Authentication Demo</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Learn Authentication with JWT tokens</h2>
        <p>This demo shows complete authentication flow: login, JWT token creation, role-based access, and logout.</p>
      </div>

      <h2>How it works</h2>
      <ol>
        <li>User logs in with credentials</li>
        <li>Server creates JWT token and sets it in an httpOnly cookie</li>
        <li>Middleware checks token on protected routes</li>
        <li>Pages verify token signature and fetch user data</li>
        <li>User can logout (clears token)</li>
      </ol>

      <h2>Demo Scenarios</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginTop: "20px" }}>
        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>🔑 Scenario 1: Login</h3>
          <p>Try logging in with demo accounts and see how JWT tokens work.</p>
          <Link href="/auth-demo/login" style={{ color: "#0070f3" }}>
            Go to Login →
          </Link>
        </div>

        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>📊 Scenario 2: User Dashboard</h3>
          <p>Visit the dashboard after login. Middleware and page verify your token.</p>
          <Link href="/auth-demo/dashboard" style={{ color: "#0070f3" }}>
            Go to Dashboard →
          </Link>
        </div>

        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>👑 Scenario 3: Admin Panel</h3>
          <p>Admin-only page. Try as user (blocked) vs admin (allowed).</p>
          <Link href="/auth-demo/admin" style={{ color: "#0070f3" }}>
            Go to Admin →
          </Link>
        </div>

        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>📋 Scenario 4: JWT Inspection</h3>
          <p>See what's inside your JWT token (payload is readable, but signature proves it's real).</p>
          <Link href="/auth-demo/token-info" style={{ color: "#0070f3" }}>
            Go to Token Info →
          </Link>
        </div>
      </div>

      <h2>Demo Accounts</h2>
      <table style={{ width: "100%", marginTop: "20px", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
            <th style={{ textAlign: "left", padding: "10px" }}>Email</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Password</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Role</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <code>admin@example.com</code>
            </td>
            <td style={{ padding: "10px" }}>
              <code>admin123</code>
            </td>
            <td style={{ padding: "10px" }}>👑 Admin</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <code>user@example.com</code>
            </td>
            <td style={{ padding: "10px" }}>
              <code>user123</code>
            </td>
            <td style={{ padding: "10px" }}>👤 User</td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>
              <code>viewer@example.com</code>
            </td>
            <td style={{ padding: "10px" }}>
              <code>viewer123</code>
            </td>
            <td style={{ padding: "10px" }}>👁️ Viewer</td>
          </tr>
        </tbody>
      </table>

      <h2>Key Concepts</h2>
      <ul>
        <li>
          <strong>JWT:</strong> Encoded token containing user data + signature. Anyone can decode the data, but only the server can create valid signatures.
        </li>
        <li>
          <strong>httpOnly Cookie:</strong> Token stored in a cookie that JavaScript can't access. Sent automatically with every request.
        </li>
        <li>
          <strong>Middleware:</strong> Quick token check at the Edge before the page loads. Redirects to login if no token.
        </li>
        <li>
          <strong>Page verification:</strong> Detailed check in the page/server action. Verifies token signature and fetches user data from database.
        </li>
        <li>
          <strong>Role-based access:</strong> Token contains user role (admin, user, viewer). Check role to allow/deny access.
        </li>
      </ul>

      <p style={{ marginTop: "30px", color: "#666" }}>
        <Link href="/">← Back to Home</Link>
      </p>
    </div>
  );
}
