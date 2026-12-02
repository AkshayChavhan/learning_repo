import Link from "next/link";

export default function PerformanceDemoPage() {
  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h1>⚡ Performance Demo</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Learn Performance Optimization</h2>
        <p>This demo shows real examples of image optimization, code splitting, ISR, and monitoring Core Web Vitals.</p>
      </div>

      <h2>Demo Scenarios</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginTop: "20px" }}>
        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>🖼️ Scenario 1: Image Optimization</h3>
          <p>See how Next.js Image component optimizes images with lazy loading, resizing, and format conversion.</p>
          <Link href="/performance-demo/images" style={{ color: "#0070f3" }}>
            Go to Image Demo →
          </Link>
        </div>

        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>📦 Scenario 2: Code Splitting</h3>
          <p>Dynamic imports and lazy loading. Load heavy components only when needed.</p>
          <Link href="/performance-demo/code-splitting" style={{ color: "#0070f3" }}>
            Go to Code Splitting →
          </Link>
        </div>

        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>⚡ Scenario 3: ISR vs SSR</h3>
          <p>Compare Incremental Static Regeneration (cached + fresh) vs Server-Side Rendering (slow).</p>
          <Link href="/performance-demo/isr-vs-ssr" style={{ color: "#0070f3" }}>
            Go to ISR vs SSR →
          </Link>
        </div>

        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>📊 Scenario 4: Web Vitals</h3>
          <p>Monitor LCP, FID, CLS in real-time. See your page's Core Web Vitals performance.</p>
          <Link href="/performance-demo/web-vitals" style={{ color: "#0070f3" }}>
            Go to Web Vitals →
          </Link>
        </div>
      </div>

      <h2>Key Performance Concepts</h2>
      <ul>
        <li>
          <strong>Image Optimization:</strong> Use Next.js Image component for automatic resizing, format conversion (WebP), and lazy loading. 50-80% smaller images.
        </li>
        <li>
          <strong>Code Splitting:</strong> Each route gets its own JavaScript bundle. Only download code for the current page, load other routes on demand.
        </li>
        <li>
          <strong>Lazy Loading:</strong> Dynamic imports load heavy components only when needed. Reduces initial page size.
        </li>
        <li>
          <strong>ISR:</strong> Cache pages, revalidate periodically. Fast for 99% of users, always fresh data.
        </li>
        <li>
          <strong>Web Vitals:</strong> LCP (when content appears), FID (response delay), CLS (layout shifts). Google's official performance metrics.
        </li>
      </ul>

      <h2>Performance Metrics You'll See</h2>
      <table style={{ width: "100%", marginTop: "15px", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
            <th style={{ textAlign: "left", padding: "10px" }}>Metric</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Good</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Bad</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <strong>LCP</strong> (Largest Contentful Paint)
            </td>
            <td style={{ padding: "10px" }}>
              <code>&lt; 2.5s</code> ✅
            </td>
            <td style={{ padding: "10px" }}>
              <code>&gt; 4s</code> ❌
            </td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <strong>FID</strong> (First Input Delay)
            </td>
            <td style={{ padding: "10px" }}>
              <code>&lt; 100ms</code> ✅
            </td>
            <td style={{ padding: "10px" }}>
              <code>&gt; 300ms</code> ❌
            </td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>
              <strong>CLS</strong> (Cumulative Layout Shift)
            </td>
            <td style={{ padding: "10px" }}>
              <code>&lt; 0.1</code> ✅
            </td>
            <td style={{ padding: "10px" }}>
              <code>&gt; 0.25</code> ❌
            </td>
          </tr>
        </tbody>
      </table>

      <p style={{ marginTop: "30px", color: "#666" }}>
        <Link href="/">← Back to Home</Link>
      </p>
    </div>
  );
}
