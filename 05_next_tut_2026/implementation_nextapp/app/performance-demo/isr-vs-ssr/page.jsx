import Link from "next/link";

// Don't prerender - allow dynamic rendering for current time
export const instant = false;

export default async function ISRvsSsrPage() {
  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h1>⚡ ISR vs SSR Comparison</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Incremental Static Regeneration (ISR)</h2>
        <p>
          ISR caches pages for a specified time, then regenerates them in the background. Best balance of speed and freshness.
        </p>
      </div>

      <h2>How ISR Works</h2>
      <div style={{ padding: "15px", backgroundColor: "#e8f4f8", borderRadius: "5px", marginBottom: "20px" }}>
        <h3>ISR Example: Revalidate every 10 seconds</h3>
        <p style={{ fontSize: "14px" }}>
          <strong>Timeline:</strong>
        </p>
        <ol style={{ fontSize: "14px" }}>
          <li>Build time: Next.js generates the page and caches it</li>
          <li>Cache period (10s): All users get the cached version (instant ✅)</li>
          <li>After 10 seconds: Next.js regenerates the page in background</li>
          <li>Users after regeneration: Get the new cached version (always fresh ✅)</li>
        </ol>
        <p style={{ fontSize: "12px", color: "#666", marginTop: "10px" }}>
          This page demonstrates the ISR concept. In production with a database, you'd see the render time update periodically.
        </p>
      </div>

      <h2>ISR Explanation</h2>
      <ol>
        <li>
          <strong>Build time:</strong> Page is rendered and cached
        </li>
        <li>
          <strong>Cache period (10s):</strong> All users get the cached version instantly
        </li>
        <li>
          <strong>After 10 seconds:</strong> Next.js regenerates the page in the background
        </li>
        <li>
          <strong>Users after regeneration:</strong> Get the new cached version
        </li>
      </ol>

      <h2>Comparison: SSR vs ISR vs SSG</h2>
      <table style={{ width: "100%", marginTop: "15px", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
            <th style={{ textAlign: "left", padding: "10px" }}>Aspect</th>
            <th style={{ textAlign: "left", padding: "10px" }}>SSR</th>
            <th style={{ textAlign: "left", padding: "10px" }}>ISR (THIS PAGE)</th>
            <th style={{ textAlign: "left", padding: "10px" }}>SSG</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <strong>Render time</strong>
            </td>
            <td style={{ padding: "10px" }}>Every request (2s)</td>
            <td style={{ padding: "10px" }}>Build + revalidate (periodic) ✅</td>
            <td style={{ padding: "10px" }}>Build only (once)</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <strong>Speed</strong>
            </td>
            <td style={{ padding: "10px" }}>Slow (2 sec) ❌</td>
            <td style={{ padding: "10px" }}>Instant (cached) ✅</td>
            <td style={{ padding: "10px" }}>Instant (cached) ✅</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <strong>Freshness</strong>
            </td>
            <td style={{ padding: "10px" }}>Always fresh ✅</td>
            <td style={{ padding: "10px" }}>Fresh every 10s ✅</td>
            <td style={{ padding: "10px" }}>Stale (until rebuild) ❌</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <strong>Server load</strong>
            </td>
            <td style={{ padding: "10px" }}>High (every request)</td>
            <td style={{ padding: "10px" }}>Low (periodic) ✅</td>
            <td style={{ padding: "10px" }}>None (static)</td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>
              <strong>Use case</strong>
            </td>
            <td style={{ padding: "10px" }}>Real-time data</td>
            <td style={{ padding: "10px" }}>Products, news ✅</td>
            <td style={{ padding: "10px" }}>Blog posts, docs</td>
          </tr>
        </tbody>
      </table>

      <h2>Code Example: ISR</h2>
      <pre
        style={{
          backgroundColor: "#f5f5f5",
          padding: "15px",
          borderRadius: "5px",
          overflow: "auto",
          marginTop: "15px",
        }}
      >
{`// ❌ SSR - Slow (renders every request)
export const revalidate = 0; // Don't cache
export default async function Page() {
  const data = await db.query(...);
  return <div>{data}</div>; // 2 seconds every request ❌
}

// ✅ ISR - Fast + Fresh (cache for 10 seconds)
export const revalidate = 10; // Revalidate every 10 seconds
export default async function Page() {
  const data = await db.query(...);
  // Cached for 10s, then regenerated ✅
  // 99% of users get instant cached version
  // Data always fresh (max 10s old)
  return <div>{data}</div>;
}

// ✅ SSG - Instant (cache until rebuild)
export const revalidate = 86400; // 1 day
export default async function Page() {
  const data = await db.query(...);
  // Cached for 1 day
  // After 1 day, Next.js regenerates
  // Max 24 hours stale
  return <div>{data}</div>;
}`}
      </pre>

      <h2>When to Use Each</h2>
      <ul>
        <li>
          <strong>SSR:</strong> Real-time data, personalized content, every user different
        </li>
        <li>
          <strong>ISR:</strong> Products, news articles, blog posts (semi-dynamic)
        </li>
        <li>
          <strong>SSG:</strong> Documentation, landing pages, blog archives (static)
        </li>
      </ul>

      <h2>Performance Impact</h2>
      <p>
        <strong>Scenario:</strong> 1000 users visit your product page
      </p>
      <table style={{ width: "100%", marginTop: "10px", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
            <th style={{ textAlign: "left", padding: "10px" }}>Strategy</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Load time</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Server calls</th>
            <th style={{ textAlign: "left", padding: "10px" }}>DB queries</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>SSR</td>
            <td style={{ padding: "10px" }}>2s per user</td>
            <td style={{ padding: "10px" }}>1000 ❌</td>
            <td style={{ padding: "10px" }}>1000 ❌</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>ISR</td>
            <td style={{ padding: "10px" }}>10ms per user ✅</td>
            <td style={{ padding: "10px" }}>1 (periodic) ✅</td>
            <td style={{ padding: "10px" }}>1 (periodic) ✅</td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>SSG</td>
            <td style={{ padding: "10px" }}>10ms per user ✅</td>
            <td style={{ padding: "10px" }}>None</td>
            <td style={{ padding: "10px" }}>None</td>
          </tr>
        </tbody>
      </table>
      <p style={{ fontSize: "12px", color: "#666", marginTop: "10px" }}>
        ISR = best balance between performance and freshness!
      </p>

      <p style={{ marginTop: "30px" }}>
        <Link href="/performance-demo">← Back to Performance Demo</Link>
      </p>
    </div>
  );
}
