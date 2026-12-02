import Link from "next/link";

export const metadata = {
  title: "Blog - SEO & Meta Tags Tutorial",
  description: "Read articles about SEO, meta tags, and Next.js optimization.",
};

// Demo blog posts
const posts = [
  {
    slug: "meta-tags-guide",
    title: "Complete Meta Tags Guide for SEO",
    excerpt: "Learn everything about meta tags, Open Graph, and how they affect your search rankings.",
    date: "Jan 15, 2024",
  },
  {
    slug: "dynamic-metadata",
    title: "Dynamic Metadata in Next.js 13+",
    excerpt: "Master generateMetadata function to create unique titles and descriptions for each page.",
    date: "Jan 10, 2024",
  },
  {
    slug: "open-graph-sharing",
    title: "Open Graph Tags for Social Sharing",
    excerpt: "Control how your content looks when shared on Twitter, Facebook, and LinkedIn.",
    date: "Jan 5, 2024",
  },
];

export default function BlogPage() {
  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>📝 Blog</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Blog Posts with Dynamic Metadata</h2>
        <p>Each blog post has unique meta tags generated from its content.</p>
      </div>

      <div style={{ display: "grid", gap: "15px" }}>
        {posts.map((post) => (
          <article
            key={post.slug}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              borderRadius: "5px",
            }}
          >
            <h3 style={{ marginTop: 0 }}>
              <Link href={`/seo-demo/blog/${post.slug}`} style={{ color: "#0070f3", textDecoration: "none" }}>
                {post.title}
              </Link>
            </h3>
            <p style={{ color: "#666", margin: "10px 0" }}>{post.excerpt}</p>
            <p style={{ fontSize: "12px", color: "#999", margin: 0 }}>{post.date}</p>
          </article>
        ))}
      </div>

      <h2>How Dynamic Metadata Works</h2>
      <pre
        style={{
          backgroundColor: "#f5f5f5",
          padding: "15px",
          borderRadius: "5px",
          overflow: "auto",
          marginTop: "15px",
        }}
      >
{`// app/seo-demo/blog/[slug]/page.jsx

export async function generateMetadata({ params }) {
  const post = await getPosts(params.slug);

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default function PostPage({ params }) {
  return <article>{post.content}</article>;
}

// Each post gets unique title/description!
// /blog/meta-tags-guide → "Complete Meta Tags Guide..."
// /blog/dynamic-metadata → "Dynamic Metadata in Next.js..."
`}
      </pre>

      <p style={{ marginTop: "30px" }}>
        <Link href="/seo-demo">← Back to SEO Demo</Link>
      </p>
    </div>
  );
}
