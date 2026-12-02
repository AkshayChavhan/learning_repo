import Link from "next/link";

export const metadata = {
  title: "SEO & Meta Tags Demo - Learn Search Engine Optimization",
  description: "Learn how to optimize your Next.js website for Google search with meta tags, Open Graph, and structured data.",
  keywords: "SEO, meta tags, Next.js, Google, search optimization",
  openGraph: {
    title: "SEO & Meta Tags Demo",
    description: "Learn search engine optimization with practical examples",
    url: "http://localhost:3000/seo-demo",
    images: [
      {
        url: "https://via.placeholder.com/1200x630?text=SEO+Demo",
        width: 1200,
        height: 630,
        alt: "SEO Demo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SEO & Meta Tags Demo",
    description: "Learn search engine optimization",
  },
};

export default function SeoDemoPage() {
  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h1>🔍 SEO & Meta Tags Demo</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Learn Search Engine Optimization</h2>
        <p>This demo shows how meta tags, Open Graph, and structured data help your pages rank in Google search.</p>
      </div>

      <h2>Demo Scenarios</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginTop: "20px" }}>
        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>📄 Scenario 1: Static Metadata</h3>
          <p>Static pages like homepage, about, contact with fixed meta tags.</p>
          <Link href="/seo-demo/pages/about" style={{ color: "#0070f3" }}>
            Go to About Page →
          </Link>
        </div>

        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>📝 Scenario 2: Dynamic Metadata</h3>
          <p>Blog posts with unique title, description for each post.</p>
          <Link href="/seo-demo/blog" style={{ color: "#0070f3" }}>
            Go to Blog →
          </Link>
        </div>

        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>🌐 Scenario 3: Open Graph Tags</h3>
          <p>See how pages look when shared on Twitter, Facebook, WhatsApp.</p>
          <Link href="/seo-demo/pages/open-graph" style={{ color: "#0070f3" }}>
            Go to OG Demo →
          </Link>
        </div>

        <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px" }}>
          <h3>📊 Scenario 4: Structured Data</h3>
          <p>Rich snippets - star ratings, prices, and other structured info in search results.</p>
          <Link href="/seo-demo/pages/structured-data" style={{ color: "#0070f3" }}>
            Go to Structured Data →
          </Link>
        </div>
      </div>

      <h2>What You'll Learn</h2>
      <ul>
        <li>
          <strong>Static metadata:</strong> Export `metadata` for pages that don't change
        </li>
        <li>
          <strong>Dynamic metadata:</strong> Use `generateMetadata` function for blog posts, products
        </li>
        <li>
          <strong>Open Graph:</strong> Control what shows when shared on social media
        </li>
        <li>
          <strong>Structured data:</strong> Add rich snippets so Google shows ratings, prices, etc.
        </li>
        <li>
          <strong>Sitemaps:</strong> Help Google discover all your pages
        </li>
      </ul>

      <h2>How Meta Tags Appear</h2>
      <div style={{ backgroundColor: "#f9f9f9", padding: "15px", borderRadius: "5px", marginTop: "15px" }}>
        <h3>In Google Search Results</h3>
        <div style={{ padding: "10px", border: "1px solid #ddd", backgroundColor: "white", marginTop: "10px" }}>
          <div style={{ color: "#1a0dab", fontSize: "18px", fontWeight: "bold" }}>
            SEO & Meta Tags Demo - Learn Search Engine Optimization
          </div>
          <div style={{ color: "#006621", fontSize: "14px" }}>
            localhost:3000 › seo-demo
          </div>
          <div style={{ color: "#545454", fontSize: "14px" }}>
            Learn how to optimize your Next.js website for Google search with meta tags, Open Graph, and structured data.
          </div>
        </div>
        <p style={{ fontSize: "12px", color: "#666", marginTop: "10px" }}>
          ☝️ Title comes from &lt;title&gt; tag, URL from canonical, description from meta description
        </p>
      </div>

      <h2>When You Share This Page</h2>
      <div style={{ backgroundColor: "#f9f9f9", padding: "15px", borderRadius: "5px", marginTop: "15px" }}>
        <h3>On Twitter / Facebook</h3>
        <div style={{ padding: "10px", border: "1px solid #ddd", backgroundColor: "white", marginTop: "10px" }}>
          <div style={{ color: "#0070f3", fontSize: "16px", fontWeight: "bold" }}>
            SEO & Meta Tags Demo
          </div>
          <div style={{ fontSize: "14px", color: "#666" }}>
            Learn search engine optimization with practical examples
          </div>
          <div style={{ fontSize: "12px", color: "#999", marginTop: "5px" }}>
            localhost:3000
          </div>
        </div>
        <p style={{ fontSize: "12px", color: "#666", marginTop: "10px" }}>
          ☝️ This comes from Open Graph tags (og:title, og:description)
        </p>
      </div>

      <h2>Quick Stats</h2>
      <table style={{ width: "100%", marginTop: "15px", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
            <th style={{ textAlign: "left", padding: "10px" }}>Metric</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Impact</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>Good meta description</td>
            <td style={{ padding: "10px" }}>+2-5% click-through rate from search</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>Open Graph tags</td>
            <td style={{ padding: "10px" }}>+2-3x more clicks when shared</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>Core Web Vitals &lt; 2.5s</td>
            <td style={{ padding: "10px" }}>Ranked higher in search</td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>Sitemap.xml</td>
            <td style={{ padding: "10px" }}>Google discovers all pages faster</td>
          </tr>
        </tbody>
      </table>

      <p style={{ marginTop: "30px", color: "#666" }}>
        <Link href="/">← Back to Home</Link>
      </p>
    </div>
  );
}
