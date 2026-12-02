import Link from "next/link";

// Demo blog posts data
const posts = {
  "meta-tags-guide": {
    title: "Complete Meta Tags Guide for SEO",
    excerpt: "Learn everything about meta tags, Open Graph, and how they affect your search rankings.",
    content: `Meta tags are HTML elements that describe your page to search engines and social media platforms. They are invisible to users but crucial for SEO.

The most important meta tags are:
- Title tag (50-60 characters)
- Meta description (150-160 characters)
- Open Graph tags (for social sharing)
- Canonical URL (avoid duplicate content)

A good meta description can increase click-through rate from search results by 2-5%. Make sure each page has a unique, compelling description.`,
    date: "Jan 15, 2024",
    image: "https://via.placeholder.com/1200x630?text=Meta+Tags+Guide",
  },
  "dynamic-metadata": {
    title: "Dynamic Metadata in Next.js 13+",
    excerpt: "Master generateMetadata function to create unique titles and descriptions for each page.",
    content: `Next.js 13 introduced the generateMetadata function, which allows you to create dynamic meta tags based on route parameters.

This is perfect for blog posts, product pages, and any dynamic content. The function is async, so you can fetch data and generate metadata on the fly.

Each page automatically gets unique title and description tags, which Google loves. This significantly improves SEO compared to static meta tags.`,
    date: "Jan 10, 2024",
    image: "https://via.placeholder.com/1200x630?text=Dynamic+Metadata",
  },
  "open-graph-sharing": {
    title: "Open Graph Tags for Social Sharing",
    excerpt: "Control how your content looks when shared on Twitter, Facebook, and LinkedIn.",
    content: `Open Graph tags control what appears when people share your content on social media. They include:
- og:title
- og:description
- og:image
- og:url
- og:type

A good Open Graph image (1200x630px) with compelling text can increase social sharing by 2-3x. Make sure to test how your page looks when shared!`,
    date: "Jan 5, 2024",
    image: "https://via.placeholder.com/1200x630?text=Open+Graph",
  },
};

// Dynamic metadata - generated per post
export async function generateMetadata({ params }) {
  const post = posts[params.slug];

  if (!post) {
    return {
      title: "Post Not Found",
    };
  }

  return {
    title: `${post.title} - SEO Blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `http://localhost:3000/seo-demo/blog/${params.slug}`,
      type: "article",
      images: [
        {
          url: post.image,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      image: post.image,
    },
  };
}

export default function BlogPostPage({ params }) {
  const post = posts[params.slug];

  if (!post) {
    return (
      <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
        <h1>Post Not Found</h1>
        <p>
          <Link href="/seo-demo/blog">← Back to Blog</Link>
        </p>
      </div>
    );
  }

  return (
    <article style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>{post.title}</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Dynamic Metadata Generated for This Post</h2>
        <p>This page used generateMetadata to create unique title, description, and Open Graph tags.</p>
      </div>

      <p style={{ color: "#666", fontSize: "14px" }}>Published: {post.date}</p>

      <div style={{ marginTop: "20px", lineHeight: "1.8" }}>
        {post.content.split("\n\n").map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>

      <h2>When You Share This Post</h2>
      <div style={{ backgroundColor: "#f9f9f9", padding: "15px", borderRadius: "5px", marginTop: "20px" }}>
        <h3>On Twitter</h3>
        <div style={{ padding: "10px", border: "1px solid #ddd", backgroundColor: "white", marginTop: "10px" }}>
          <div style={{ color: "#0070f3", fontSize: "16px", fontWeight: "bold" }}>
            {post.title}
          </div>
          <div style={{ fontSize: "14px", color: "#666" }}>
            {post.excerpt}
          </div>
        </div>
        <p style={{ fontSize: "12px", color: "#666", marginTop: "10px" }}>
          ☝️ This all comes from Open Graph tags! Try sharing this page on Twitter/Facebook to see it in action.
        </p>
      </div>

      <h2>Code Behind This</h2>
      <pre
        style={{
          backgroundColor: "#f5f5f5",
          padding: "15px",
          borderRadius: "5px",
          overflow: "auto",
          marginTop: "15px",
        }}
      >
{`export async function generateMetadata({ params }) {
  const post = posts[params.slug];

  return {
    title: \`\${post.title} - SEO Blog\`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [{ url: post.image }],
    },
  };
}

// /blog/meta-tags-guide → "Complete Meta Tags Guide..."
// /blog/dynamic-metadata → "Dynamic Metadata in Next.js..."
// Each post gets unique metadata automatically!`}
      </pre>

      <p style={{ marginTop: "30px" }}>
        <Link href="/seo-demo/blog">← Back to Blog</Link>
        {" | "}
        <Link href="/seo-demo">SEO Demo Home</Link>
      </p>
    </article>
  );
}
