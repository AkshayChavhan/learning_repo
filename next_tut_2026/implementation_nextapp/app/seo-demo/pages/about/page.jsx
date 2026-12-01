import Link from "next/link";

// Static metadata - same for every visitor
export const metadata = {
  title: "About Us - SEO & Meta Tags Demo",
  description: "Learn about our SEO demo project and how to optimize Next.js websites for Google search.",
  openGraph: {
    title: "About Us - SEO Demo",
    description: "Learn about our SEO optimization project",
    url: "http://localhost:3000/seo-demo/pages/about",
    type: "website",
  },
};

export default function AboutPage() {
  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>About This Demo</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Static Metadata Example</h2>
        <p>This page uses static metadata - the same title and description for every visitor.</p>
      </div>

      <h2>How This Works</h2>
      <pre
        style={{
          backgroundColor: "#f5f5f5",
          padding: "15px",
          borderRadius: "5px",
          overflow: "auto",
          marginTop: "15px",
        }}
      >
{`export const metadata = {
  title: "About Us - SEO & Meta Tags Demo",
  description: "Learn about our SEO demo project...",
  openGraph: {
    title: "About Us - SEO Demo",
    description: "Learn about our project",
  },
};

export default function AboutPage() {
  return <h1>About Us</h1>;
}`}
      </pre>

      <h2>When to Use Static Metadata</h2>
      <ul>
        <li>✅ Homepage</li>
        <li>✅ About page</li>
        <li>✅ Contact page</li>
        <li>✅ Pricing page</li>
        <li>✅ Any page that doesn't change per user</li>
      </ul>

      <h2>When to Use Dynamic Metadata</h2>
      <ul>
        <li>✅ Blog posts (each post has different title/description)</li>
        <li>✅ Product pages (each product is different)</li>
        <li>✅ User profiles (each user is different)</li>
        <li>✅ Dynamic routes with [param]</li>
      </ul>

      <div style={{ backgroundColor: "#ddf", padding: "15px", borderRadius: "5px", marginTop: "20px" }}>
        <h3>📝 Check the HTML Source</h3>
        <p>Open DevTools (F12) → Elements tab and look for:</p>
        <code>&lt;title&gt;About Us - SEO & Meta Tags Demo&lt;/title&gt;</code>
        <br />
        <code>&lt;meta name="description" content="Learn about..."&gt;</code>
        <br />
        <code>&lt;meta property="og:title" content="About Us..."&gt;</code>
      </div>

      <p style={{ marginTop: "30px" }}>
        <Link href="/seo-demo">← Back to SEO Demo</Link>
      </p>
    </div>
  );
}
