import Link from "next/link";

export const metadata = {
  title: "Open Graph Tags Demo - See Social Preview",
  description: "Learn how Open Graph tags control what appears when you share content on Twitter, Facebook, and LinkedIn.",
  openGraph: {
    title: "🌐 Open Graph Demo - Share to See Preview",
    description: "Watch how Open Graph tags control your social media preview. Try sharing this page!",
    url: "http://localhost:3000/seo-demo/pages/open-graph",
    type: "website",
    images: [
      {
        url: "https://via.placeholder.com/1200x630?text=Open+Graph+Tags",
        width: 1200,
        height: 630,
        alt: "Open Graph Tags Demo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "🌐 Open Graph Demo",
    description: "Learn how Open Graph tags control social sharing",
    image: "https://via.placeholder.com/1200x630?text=OG+Tags+Demo",
  },
};

export default function OpenGraphPage() {
  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>🌐 Open Graph Tags Demo</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Try Sharing This Page!</h2>
        <p>Copy this page's URL and share it on Twitter, Facebook, or LinkedIn to see the Open Graph preview in action.</p>
      </div>

      <h2>What Are Open Graph Tags?</h2>
      <p>
        Open Graph tags tell social media platforms (Twitter, Facebook, LinkedIn, WhatsApp) what to show when your page is shared. They control the
        title, description, and image that appears in the preview.
      </p>

      <h2>Example: This Page's Tags</h2>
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
  openGraph: {
    title: "🌐 Open Graph Demo - Share to See Preview",
    description: "Watch how Open Graph tags control your social media preview.",
    url: "http://localhost:3000/seo-demo/pages/open-graph",
    images: [{
      url: "https://via.placeholder.com/1200x630?text=OG+Tags",
      width: 1200,
      height: 630,
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "🌐 Open Graph Demo",
    image: "https://via.placeholder.com/...",
  },
};`}
      </pre>

      <h2>When You Share This Page</h2>
      <div style={{ backgroundColor: "#f9f9f9", padding: "15px", borderRadius: "5px", marginTop: "20px" }}>
        <h3>On Twitter / X</h3>
        <p>You'll see:</p>
        <ul>
          <li>
            <strong>Title:</strong> 🌐 Open Graph Demo - Share to See Preview
          </li>
          <li>
            <strong>Description:</strong> Watch how Open Graph tags control your social media preview...
          </li>
          <li>
            <strong>Image:</strong> The 1200x630px placeholder image (og:image)
          </li>
        </ul>
      </div>

      <h2>Open Graph Tag Types</h2>
      <table style={{ width: "100%", marginTop: "15px", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
            <th style={{ textAlign: "left", padding: "10px" }}>Tag</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Purpose</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Example</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>og:title</td>
            <td style={{ padding: "10px" }}>Title shown in preview</td>
            <td style={{ padding: "10px" }}>Open Graph Demo</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>og:description</td>
            <td style={{ padding: "10px" }}>Description in preview</td>
            <td style={{ padding: "10px" }}>Learn how tags control sharing...</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>og:image</td>
            <td style={{ padding: "10px" }}>Image shown (1200x630px)</td>
            <td style={{ padding: "10px" }}>URL to image</td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>og:url</td>
            <td style={{ padding: "10px" }}>Canonical URL</td>
            <td style={{ padding: "10px" }}>https://example.com/page</td>
          </tr>
        </tbody>
      </table>

      <h2>Twitter Cards</h2>
      <p>Twitter also supports its own tags (twitter:card, twitter:image, etc.) for more control over Twitter previews.</p>
      <ul>
        <li>
          <strong>summary_large_image:</strong> Large image preview (like this page)
        </li>
        <li>
          <strong>summary:</strong> Small image preview
        </li>
      </ul>

      <h2>💡 Pro Tip</h2>
      <p>
        Use different OG tags for each page! A unique, compelling title and description increases social sharing by 2-3x compared to generic previews.
      </p>

      <p style={{ marginTop: "30px" }}>
        <Link href="/seo-demo">← Back to SEO Demo</Link>
      </p>
    </div>
  );
}
