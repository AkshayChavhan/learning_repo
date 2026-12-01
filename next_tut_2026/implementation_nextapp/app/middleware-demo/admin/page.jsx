import Link from "next/link";
import { cookies } from "next/headers";

// Admin-only page - Middleware checks if user has admin role
// Protected by middleware.js - only accessible with valid admin token

export const instant = false;

export default async function AdminPage() {
  let token = "";
  let role = "";
  let username = "";

  try {
    const cookieStore = await cookies();
    token = cookieStore.get("demo-token")?.value || "";
    [role, username] = token?.split(":") || ["", ""];
  } catch (err) {
    // Cookies not available during prerendering - will be redirected by middleware at runtime
  }

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h1>👑 Admin Panel</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Admin Access Granted!</h2>
        <p>Middleware verified you are an admin.</p>
      </div>

      <h2>How Middleware Blocked Non-Admins</h2>
      <ol>
        <li>Someone tries to visit <code>/admin</code></li>
        <li>Middleware reads their token: <code>{token}</code></li>
        <li>Middleware checks: <code>role === 'admin'?</code></li>
        <li>If YES (like you) → Allow access ✅</li>
        <li>If NO → Redirect to <code>/unauthorized</code> ❌</li>
      </ol>

      <h2>Your Role</h2>
      <p>
        <strong>Username:</strong> <code>{username}</code>
        <br />
        <strong>Role:</strong> <code>{role}</code>
      </p>

      <h2>Admin Actions</h2>
      <ul>
        <li>✓ View dashboard</li>
        <li>✓ Access admin panel</li>
        <li>✓ Manage users</li>
        <li>✓ View analytics</li>
      </ul>

      <p style={{ marginTop: "30px" }}>
        <Link href="/middleware-demo">← Back to Middleware Demo</Link>
      </p>
    </div>
  );
}
