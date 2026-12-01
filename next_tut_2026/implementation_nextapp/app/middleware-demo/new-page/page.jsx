import Link from "next/link";

// This page is reached via redirect from /old-page

export default function NewPagePage() {
  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h1>✅ New Page</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>🔄 Redirect Successful</h2>
        <p>Middleware redirected you from <code>/old-page</code> to <code>/new-page</code>.</p>
      </div>

      <h2>How Redirect Works</h2>
      <ol>
        <li>User visits <code>/old-page</code></li>
        <li>Middleware intercepts the request</li>
        <li>Middleware checks: "Is this /old-page?"</li>
        <li>Middleware redirects: <code>NextResponse.redirect('/new-page')</code></li>
        <li>User sees <code>/new-page</code> in browser URL</li>
      </ol>

      <h2>Redirect Code</h2>
      <pre style={{ backgroundColor: "#f5f5f5", padding: "15px", borderRadius: "5px" }}>
{`if (pathname === '/middleware-demo/old-page') {
  return NextResponse.redirect(
    new URL('/middleware-demo/new-page', request.url),
    301  // Permanent redirect (HTTP 301)
  );
}`}
      </pre>

      <h2>Try It</h2>
      <p>
        <Link href="/middleware-demo/old-page">Visit /old-page</Link> — you'll be redirected here!
      </p>

      <p style={{ marginTop: "30px" }}>
        <Link href="/middleware-demo">← Back to Middleware Demo</Link>
      </p>
    </div>
  );
}
