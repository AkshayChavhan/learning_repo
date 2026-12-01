import Link from "next/link";

// Overview page for middleware examples

export default function MiddlewareDemoPage() {
  return (
    <>
      <h1>Middleware Demo</h1>

      <h2>What is Middleware?</h2>
      <p>
        Middleware runs <strong>before</strong> your request reaches the page. It's perfect for:
      </p>
      <ul>
        <li>✅ Authentication (check if user is logged in)</li>
        <li>✅ Authorization (check if user has permission)</li>
        <li>✅ Redirects (old URL → new URL)</li>
        <li>✅ Adding headers (security, tracking)</li>
        <li>✅ Logging requests</li>
      </ul>

      <h2>Try These Demos</h2>

      <div style={{ display: "grid", gap: "20px" }}>
        {/* Auth Demo */}
        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>🔐 Authentication Check</h3>
          <p>Middleware checks if you're logged in before showing the page.</p>
          <ul>
            <li>
              <Link href="/middleware-demo/dashboard">Visit /dashboard</Link> (protected)
            </li>
            <li>
              <Link href="/middleware-demo/login">Go to /login</Link> first to get token
            </li>
          </ul>
          <p style={{ fontSize: "0.9em", color: "#666" }}>
            Try: Login as "user" (password: anything), then visit dashboard
          </p>
        </div>

        {/* Admin Demo */}
        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>👑 Admin-Only Route</h3>
          <p>Middleware checks if user is admin before allowing access.</p>
          <ul>
            <li>
              <Link href="/middleware-demo/admin">Visit /admin</Link> (admin only)
            </li>
            <li>
              <Link href="/middleware-demo/login">Login as admin</Link> first (password: "admin")
            </li>
          </ul>
          <p style={{ fontSize: "0.9em", color: "#666" }}>
            Try: Login as "admin" (password: admin), then visit /admin
          </p>
        </div>

        {/* Redirect Demo */}
        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>🔄 URL Redirect</h3>
          <p>Middleware redirects old URLs to new ones.</p>
          <ul>
            <li>
              <Link href="/middleware-demo/old-page">Visit /old-page</Link> (redirects to /new-page)
            </li>
          </ul>
          <p style={{ fontSize: "0.9em", color: "#666" }}>
            Middleware redirects /old-page → /new-page (HTTP 301)
          </p>
        </div>

        {/* Headers Demo */}
        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>📋 Custom Headers</h3>
          <p>Middleware adds headers to every response for security and tracking.</p>
          <ul>
            <li>
              <Link href="/middleware-demo/headers">View headers</Link> added by middleware
            </li>
          </ul>
          <p style={{ fontSize: "0.9em", color: "#666" }}>
            Middleware adds: X-Middleware-Ran, X-Request-Path, X-Content-Type-Options
          </p>
        </div>
      </div>

      <h2>How It Works</h2>
      <pre style={{ backgroundColor: "#f5f5f5", padding: "15px", borderRadius: "5px" }}>
{`User Request
    ↓
Middleware (middleware.js)
├─ Check: Is user logged in?
├─ Check: Does user have permission?
├─ Check: Old URL → redirect?
├─ Action: Add headers
    ↓
Page / Route Handler
    ↓
Response`}
      </pre>

      <h2>Middleware Code</h2>
      <p>See <code>middleware.js</code> in the root of the project for the full implementation.</p>

      <h2>Key Concepts</h2>
      <table>
        <thead>
          <tr>
            <th>Concept</th>
            <th>What It Does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>matcher</strong>
            </td>
            <td>Which routes should trigger middleware</td>
          </tr>
          <tr>
            <td>
              <strong>request</strong>
            </td>
            <td>The incoming HTTP request (headers, cookies, URL)</td>
          </tr>
          <tr>
            <td>
              <strong>NextResponse.next()</strong>
            </td>
            <td>Allow request to continue</td>
          </tr>
          <tr>
            <td>
              <strong>NextResponse.redirect()</strong>
            </td>
            <td>Send user to a different URL</td>
          </tr>
          <tr>
            <td>
              <strong>response.headers.set()</strong>
            </td>
            <td>Add custom headers to response</td>
          </tr>
        </tbody>
      </table>

      <p>
        <Link href="/">← Back to Home</Link>
      </p>
    </>
  );
}
