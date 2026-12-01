import { headers } from "next/headers";
import Link from "next/link";

// Demo page showing headers added by middleware

export const instant = false;

export default async function HeadersPage() {
  const headersList = await headers();

  // Get custom headers added by middleware
  const middlewareRan = headersList.get("x-middleware-ran");
  const requestPath = headersList.get("x-request-path");
  const contentTypeOptions = headersList.get("x-content-type-options");
  const frameOptions = headersList.get("x-frame-options");

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h1>📋 Custom Headers</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Headers Added by Middleware</h2>
        <p>Middleware adds custom headers to every response for security and tracking.</p>
      </div>

      <h2>Headers This Page Received</h2>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
            <th style={{ textAlign: "left", padding: "10px" }}>Header Name</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Value</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <code>X-Middleware-Ran</code>
            </td>
            <td style={{ padding: "10px" }}>
              <code>{middlewareRan || "(not set)"}</code>
            </td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <code>X-Request-Path</code>
            </td>
            <td style={{ padding: "10px" }}>
              <code>{requestPath || "(not set)"}</code>
            </td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <code>X-Content-Type-Options</code>
            </td>
            <td style={{ padding: "10px" }}>
              <code>{contentTypeOptions || "(not set)"}</code>
            </td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>
              <code>X-Frame-Options</code>
            </td>
            <td style={{ padding: "10px" }}>
              <code>{frameOptions || "(not set)"}</code>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Middleware Code</h2>
      <pre style={{ backgroundColor: "#f5f5f5", padding: "15px", borderRadius: "5px", overflow: "auto" }}>
{`// middleware.js
export function middleware(request) {
  const response = NextResponse.next();

  // Add tracking headers
  response.headers.set('X-Middleware-Ran', 'true');
  response.headers.set('X-Request-Path', pathname);

  // Add security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');

  return response;
}`}
      </pre>

      <h2>Why Add Headers?</h2>
      <ul>
        <li>
          <strong>Security:</strong> <code>X-Content-Type-Options: nosniff</code> prevents MIME type sniffing
        </li>
        <li>
          <strong>Security:</strong> <code>X-Frame-Options: DENY</code> prevents clickjacking
        </li>
        <li>
          <strong>Tracking:</strong> <code>X-Middleware-Ran: true</code> shows middleware executed
        </li>
        <li>
          <strong>Logging:</strong> <code>X-Request-Path</code> logs the request path
        </li>
      </ul>

      <p style={{ marginTop: "30px" }}>
        <Link href="/middleware-demo">← Back to Middleware Demo</Link>
      </p>
    </div>
  );
}
