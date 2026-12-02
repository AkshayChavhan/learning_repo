import Link from "next/link";

export const metadata = {
  title: "Structured Data Demo - Rich Snippets in Search",
  description: "Learn how structured data (Schema.org) adds rich snippets like ratings, prices, and recipes to Google search results.",
};

export default function StructuredDataPage() {
  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>📊 Structured Data Demo</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Rich Snippets in Search Results</h2>
        <p>Structured data tells Google how to display rich snippets - star ratings, prices, recipes, and more.</p>
      </div>

      <h2>What is Structured Data?</h2>
      <p>
        Structured data (Schema.org) is JSON-LD code that describes your content to search engines. It tells Google: "This is an article", "This has 5-star
        rating", "This product costs $29.99", etc.
      </p>

      <h2>When You Search on Google</h2>
      <div style={{ backgroundColor: "#f9f9f9", padding: "15px", borderRadius: "5px", marginTop: "20px" }}>
        <h3>❌ Without Structured Data</h3>
        <div style={{ padding: "10px", border: "1px solid #ddd", backgroundColor: "white", marginTop: "10px" }}>
          <div style={{ color: "#1a0dab", fontSize: "18px", fontWeight: "bold" }}>
            React Tips & Tricks - Best Patterns
          </div>
          <div style={{ color: "#006621", fontSize: "14px" }}>
            example.com › blog
          </div>
          <div style={{ color: "#545454", fontSize: "14px" }}>
            Learn best React patterns and optimization tips for building scalable applications.
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: "#f9f9f9", padding: "15px", borderRadius: "5px", marginTop: "20px" }}>
        <h3>✅ With Structured Data (Rich Snippet)</h3>
        <div style={{ padding: "10px", border: "1px solid #ddd", backgroundColor: "white", marginTop: "10px" }}>
          <div style={{ color: "#1a0dab", fontSize: "18px", fontWeight: "bold" }}>
            React Tips & Tricks - Best Patterns
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "14px", color: "#d4a500" }}>
            ⭐⭐⭐⭐⭐ <span>(4.8) · 320 reviews</span>
          </div>
          <div style={{ color: "#006621", fontSize: "14px" }}>
            example.com › blog
          </div>
          <div style={{ color: "#545454", fontSize: "14px" }}>
            Learn best React patterns and optimization tips...
          </div>
          <div style={{ fontSize: "12px", color: "#555", marginTop: "5px" }}>
            By John Doe · Jan 15, 2024
          </div>
        </div>
      </div>

      <p style={{ fontSize: "12px", color: "#666", marginTop: "10px" }}>
        ☝️ The star rating and review count come from structured data!
      </p>

      <h2>Structured Data Example</h2>
      <pre
        style={{
          backgroundColor: "#f5f5f5",
          padding: "15px",
          borderRadius: "5px",
          overflow: "auto",
          marginTop: "15px",
        }}
      >
{`export default function ArticlePage() {
  return (
    <>
      <article>
        <h1>React Tips & Tricks</h1>
      </article>

      {/* Structured data for rich snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: "React Tips & Tricks",
            description: "Best React patterns...",
            image: "/react-tips.jpg",
            author: {
              "@type": "Person",
              name: "John Doe",
            },
            datePublished: "2024-01-15",
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: "4.8",
              ratingCount: "320",
            },
          }),
        }}
      />
    </>
  );
}`}
      </pre>

      <h2>Common Structured Data Types</h2>
      <table style={{ width: "100%", marginTop: "15px", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
            <th style={{ textAlign: "left", padding: "10px" }}>Type</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Rich Snippet Shows</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Use For</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>Article</td>
            <td style={{ padding: "10px" }}>Author, date, thumbnail</td>
            <td style={{ padding: "10px" }}>Blog posts, news</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>Product</td>
            <td style={{ padding: "10px" }}>⭐ Rating, price, availability</td>
            <td style={{ padding: "10px" }}>E-commerce products</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>Recipe</td>
            <td style={{ padding: "10px" }}>⭐ Rating, cook time, calories</td>
            <td style={{ padding: "10px" }}>Recipes</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>Event</td>
            <td style={{ padding: "10px" }}>Date, location, ticket price</td>
            <td style={{ padding: "10px" }}>Events, concerts</td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>Organization</td>
            <td style={{ padding: "10px" }}>Logo, name, contact</td>
            <td style={{ padding: "10px" }}>Company homepage</td>
          </tr>
        </tbody>
      </table>

      <h2>Benefits</h2>
      <ul>
        <li>⭐ Star ratings increase click-through rate by 20-30%</li>
        <li>💰 Price display increases conversions</li>
        <li>🎥 Video thumbnail in search results</li>
        <li>📅 Event information displayed directly</li>
      </ul>

      <h2>Test Your Structured Data</h2>
      <p>Use Google's Rich Results Test: https://search.google.com/test/rich-results</p>

      <p style={{ marginTop: "30px" }}>
        <Link href="/seo-demo">← Back to SEO Demo</Link>
      </p>
    </div>
  );
}
