import Link from "next/link";
import { cookies } from "next/headers";

// Protected page - Middleware checks if user is logged in before showing this
// Protected by middleware.js

export const instant = false;

export default async function DashboardPage() {
  // Get token from cookies (middleware already verified it exists)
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
      <h1>🎉 Dashboard</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ You Made It!</h2>
        <p>Middleware allowed you through because you have a valid token.</p>
      </div>

      <h2>Your Info</h2>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <strong>Username:</strong>
            </td>
            <td style={{ padding: "10px" }}>
              <code>{username || "unknown"}</code>
            </td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <strong>Role:</strong>
            </td>
            <td style={{ padding: "10px" }}>
              <code>{role === "admin" ? "👑 Admin" : "👤 User"}</code>
            </td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>
              <strong>Token:</strong>
            </td>
            <td style={{ padding: "10px" }}>
              <code>{token}</code>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>What Happened</h2>
      <ol>
        <li>You visited <code>/dashboard</code></li>
        <li>Middleware ran (middleware.js)</li>
        <li>Middleware checked: "Do you have a token?"</li>
        <li>Middleware found your token in the cookie ✅</li>
        <li>Middleware allowed the request through</li>
        <li>You see this page</li>
      </ol>

      <h2>Try This</h2>
      <ul>
        <li>
          <Link href="/middleware-demo/admin">Try visiting /admin</Link> (admin only)
          {role !== "admin" && " — You'll be blocked!"}
          {role === "admin" && " — You can access it!"}
        </li>
        <li>
          <Link href="/middleware-demo/logout">Logout</Link> and try visiting <code>/dashboard</code> again
        </li>
      </ul>

      <h2>Logout</h2>
      <p>
        <Link href="/middleware-demo/logout">
          <button style={{ padding: "10px 20px", backgroundColor: "#f33", color: "white", border: "none", borderRadius: "5px", cursor: "pointer" }}>
            🚪 Logout
          </button>
        </Link>
      </p>

      <p style={{ marginTop: "30px" }}>
        <Link href="/middleware-demo">← Back to Middleware Demo</Link>
      </p>
    </div>
  );
}
