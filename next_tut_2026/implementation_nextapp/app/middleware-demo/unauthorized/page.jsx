import Link from "next/link";

// Page shown when user doesn't have permission

export default function UnauthorizedPage() {
  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h1>❌ Access Denied</h1>

      <div style={{ backgroundColor: "#fcc", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>Unauthorized</h2>
        <p>Middleware blocked your access because you don't have the required permissions.</p>
      </div>

      <h2>What Happened</h2>
      <ol>
        <li>You tried to visit <code>/admin</code></li>
        <li>Middleware checked your token</li>
        <li>Middleware saw your role is NOT 'admin'</li>
        <li>Middleware redirected you here ❌</li>
      </ol>

      <h2>To Access Admin Panel</h2>
      <p>You need to login as an admin user:</p>
      <ul>
        <li>
          <Link href="/middleware-demo/logout">Logout</Link>
        </li>
        <li>
          <Link href="/middleware-demo/login">Login as admin</Link> (username: admin, password: admin)
        </li>
        <li>
          <Link href="/middleware-demo/admin">Try /admin again</Link>
        </li>
      </ul>

      <p style={{ marginTop: "30px" }}>
        <Link href="/middleware-demo">← Back to Middleware Demo</Link>
      </p>
    </div>
  );
}
