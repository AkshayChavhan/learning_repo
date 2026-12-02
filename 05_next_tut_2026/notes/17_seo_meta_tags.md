# SEO & Meta Tags

SEO (Search Engine Optimization) = making your page discoverable in Google search. Meta tags tell search engines what your page is about, so it ranks for relevant queries and shows up in search results with an attractive preview.

## 🟢 Beginner — What it is & why it matters

**Mental model:** Meta tags = your page's résumé for search engines. They summarize your page so Google understands it and shows it to the right people.

### Why SEO matters

```
Without SEO:
✖ Build great content
✖ Google doesn't understand it
✖ Nobody finds it in search ❌

With SEO:
✅ Add meta tags
✅ Google understands & ranks it
✅ People find it in search ✅
✅ More traffic = more users = more revenue
```

### Three main uses of meta tags

| Tag Type | Purpose | Seen where | Example |
|----------|---------|-----------|---------|
| **Meta Description** | Summary in search results | Google search results | "Learn Next.js from beginner to expert" |
| **Open Graph (OG)** | Preview when shared | Twitter, Facebook, WhatsApp | Title, description, image |
| **Structured Data** | Rich snippets | Search results | Star ratings, prices, recipes |

### Real example: How meta tags appear

**In Google Search:**

```
Next.js Tutorial - Learn from Beginner to Expert
nextjs-tutorial.com › learn
Learn Next.js with practical examples and real-world projects.
```

(Title = meta title, URL = canonical, Description = meta description)

**When shared on Twitter:**

```
[Image preview]
Next.js Tutorial ← og:title
Learn Next.js with practical examples ← og:description
nextjs-tutorial.com ← og:url
```

### In Next.js: Static metadata

```javascript
// app/page.jsx
export const metadata = {
  title: 'Next.js Tutorial',
  description: 'Learn Next.js from beginner to expert',
};

export default function Home() {
  return <h1>Learn Next.js</h1>;
}

// Output HTML:
// <title>Next.js Tutorial</title>
// <meta name="description" content="Learn Next.js from beginner to expert" />
```

---

## 🟡 Intermediate — Common patterns & best practices

### Complete metadata object

```javascript
export const metadata = {
  // Basic SEO
  title: 'Next.js Tutorial - Learn Web Development',
  description: 'Complete guide to Next.js from beginner to expert',
  keywords: 'Next.js, React, web development, server components',

  // Canonical URL (avoid duplicate content penalty)
  canonical: 'https://nextjs-tutorial.com/learn',

  // Open Graph (for social sharing)
  openGraph: {
    title: 'Next.js Tutorial',
    description: 'Learn Next.js with practical examples',
    url: 'https://nextjs-tutorial.com',
    type: 'website',
    images: [
      {
        url: 'https://nextjs-tutorial.com/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Next.js Tutorial',
      },
    ],
  },

  // Twitter Card (for Twitter preview)
  twitter: {
    card: 'summary_large_image', // or 'summary'
    title: 'Next.js Tutorial',
    description: 'Learn Next.js',
    image: 'https://nextjs-tutorial.com/og-image.jpg',
  },

  // Robots (tell search engines what to do)
  robots: {
    index: true, // Allow indexing
    follow: true, // Allow following links
    nocache: false,
  },

  // Viewport (mobile optimization)
  viewport: 'width=device-width, initial-scale=1',
};
```

### Dynamic metadata (for blog posts, products)

```javascript
// app/posts/[slug]/page.jsx
import { getPosts } from '@/lib/posts';

// generateMetadata is a special function name — it MUST be named exactly // that. You cannot name it anything else.
export async function generateMetadata({ params }) {
  const post = await getPosts(params.slug);

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author],
      images: [
        {
          url: post.featuredImage,
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function PostPage({ params }) {
  const post = await getPosts(params.slug);
  return <article>{post.content}</article>;
}
```

### Structured data (Rich snippets)

```javascript
// Tell Google this is an article with rating
export const metadata = {
  title: 'React Tips & Tricks',
  description: 'Best React patterns',
};

export default function ArticlePage() {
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
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: 'React Tips & Tricks',
            description: 'Best React patterns',
            image: '/react-tips.jpg',
            author: {
              '@type': 'Person',
              name: 'John Doe',
            },
            datePublished: '2024-01-01',
            dateModified: '2024-01-15',
            articleBody: 'The article content here...',
          }),
        }}
      />
    </>
  );
}

// Google shows in search:
// ⭐⭐⭐⭐⭐ (5 stars)
// React Tips & Tricks
// By John Doe · Jan 1, 2024
```

### Generating sitemaps

```javascript
// app/sitemap.ts (auto-generated)
import { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/posts';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();

  const postsMap = posts.map((post) => ({
    url: `https://example.com/posts/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [
    {
      url: 'https://example.com',
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: 'https://example.com/about',
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    ...postsMap,
  ];
}

// Generates: /sitemap.xml
// Add to robots.txt: Sitemap: https://example.com/sitemap.xml
```

### robots.txt (control search engine crawling)

```
# public/robots.txt

User-agent: *
Allow: /
Disallow: /admin
Disallow: /private
Disallow: /api/

Crawl-delay: 1

Sitemap: https://example.com/sitemap.xml
```

---

## 🔴 Expert — Under the hood & gotchas

### Google's ranking factors (simplified)

```
Google considers:

1. Content quality (most important)
   - Original, helpful, comprehensive
   - Satisfies user intent
   - Well-written

2. Core Web Vitals
   - LCP < 2.5s
   - FID < 100ms
   - CLS < 0.1

3. Mobile-friendly (responsive design)

4. HTTPS (secure connection)

5. Meta tags
   - Title (50-60 chars)
   - Description (150-160 chars)
   - Keywords (less important now)

6. Backlinks (other sites linking to you)

7. Site structure (clear hierarchy)

8. Page speed (covered by Core Web Vitals)
```

### How search engines work

```
Step 1: Crawling
- Googlebot visits your site
- Follows links to find all pages
- Respects robots.txt rules

Step 2: Indexing
- Reads HTML (including meta tags)
- Renders JavaScript (if needed)
- Understands page content
- Stores in index

Step 3: Ranking
- Uses 200+ factors to rank
- Core Web Vitals = major factor
- Meta tags = minor factor
- Content quality = major factor
- Backlinks = major factor

Step 4: Serving
- Shows top-ranked results for queries
- Displays title, URL, description from meta tags
```

### Meta tag best practices

| Practice | Why | Example |
|----------|-----|---------|
| **Title 50-60 chars** | Fits in search results | "Next.js Tutorial - Learn Web Dev" |
| **Description 150-160 chars** | Fully visible in results | "Complete guide to Next.js from beginner to expert with practical examples" |
| **Unique per page** | Avoid duplicate content penalty | Each page gets unique title/description |
| **Include keywords naturally** | Google understands topic | "Learn Next.js, React, server components" |
| **Avoid keyword stuffing** | Google penalizes it | ❌ "best best best Next.js tutorial" |
| **Add Open Graph tags** | Better social sharing | 2x more clicks when shared |
| **Use canonical URL** | Avoid duplicate indexing | Specify main version if duplicates exist |

### Common SEO mistakes in Next.js

| Mistake | Problem | Fix |
|---------|---------|-----|
| No metadata export | Generic title/description ❌ | Add `export const metadata` |
| Duplicate titles on all pages | Google confused ❌ | Use dynamic `generateMetadata` |
| Poor Core Web Vitals | Ranked lower ❌ | Use Image component, code split (Tut10) |
| No sitemap | Google misses pages ❌ | Add `app/sitemap.ts` |
| Blocking robots.txt | Google can't crawl ❌ | Make sure public/robots.txt allows crawling |
| Broken internal links | Bad user experience ❌ | Test all links work |
| Thin content | Ranked lower ❌ | Write comprehensive, helpful content |
| Slow images | Poor Core Web Vitals ❌ | Use Next.js Image component |

### Title tag best practices

```javascript
// ❌ Too short (vague)
title: 'Home'

// ❌ Too long (truncated)
title: 'The Complete Guide to Next.js for Beginners Including Server Components, Middleware, Authentication and Performance Optimization'

// ✅ Just right (50-60 chars, includes keyword)
title: 'Next.js Tutorial - Learn Web Development'

// ✅ Dynamic (for products/posts)
title: `${product.name} - Buy Online | MyStore`
```

### Description tag best practices

```javascript
// ❌ Too short
description: 'Next.js tutorial'

// ❌ Too long (truncated)
description: 'This is a comprehensive guide that teaches you everything about Next.js including...' (160+ chars)

// ✅ Perfect (150-160 chars, compelling)
description: 'Learn Next.js from beginner to expert with practical examples, real projects, and best practices for building fast, scalable web applications.'

// ✅ Dynamic (for products)
description: `${product.name}. ${product.price}. ${product.rating} stars from ${product.reviews} reviews.`
```

### Interview angle

> **Q: Why are meta tags important for SEO?**
>
> **A:** Meta tags tell search engines what your page is about. The description tag appears in 160 characters in search results, so a good description increases click-through rate by 2-5x. Open Graph tags control the preview when people share on social media — better previews = more clicks. Title tags are visible in browser tabs and search results, so they affect both search rankings and CTR.

> **Q: How do you handle dynamic meta tags in Next.js?**
>
> **A:** Use the `generateMetadata` function (async). It receives route parameters, fetches data (blog post, product), and returns dynamic metadata. This ensures each page has unique, relevant title and description tags. Next.js handles caching and merging with layout metadata automatically.

> **Q: What's the difference between static and dynamic metadata?**
>
> **A:** Static metadata is hardcoded in `export const metadata`. Use for pages that don't change (home, about). Dynamic metadata uses `generateMetadata` function. Use for routes with parameters like `/posts/[slug]` where each post needs its own title/description. Dynamic is more flexible but slightly slower.

> **Q: How do you prevent Google from indexing certain pages?**
>
> **A:** Set `robots: { index: false }` in metadata. For sensitive pages like `/admin` or `/api/secret`, you should block them in `robots.txt` or use `noindex` metadata. Google respects both, but `robots.txt` is for crawlers (prevent crawling), while `noindex` metadata is for indexing (allow crawling but don't index).

---

## SEO audit checklist

```
✓ Meta tags
  ☐ Unique title on every page (50-60 chars)
  ☐ Unique description (150-160 chars)
  ☐ Open Graph tags (title, description, image)
  ☐ Twitter card tags
  ☐ Canonical URL (if duplicates exist)

✓ Performance (Core Web Vitals)
  ☐ LCP < 2.5s (use Next.js Image)
  ☐ FID < 100ms (code split heavy components)
  ☐ CLS < 0.1 (set image dimensions)

✓ Site structure
  ☐ Clear navigation
  ☐ Logical hierarchy
  ☐ Internal links work
  ☐ robots.txt allows crawling
  ☐ sitemap.xml exists and is submitted

✓ Content
  ☐ Original, helpful content
  ☐ Proper heading hierarchy (H1, H2, H3)
  ☐ No keyword stuffing
  ☐ Mobile-friendly (responsive)

✓ Tools to check
  ☐ Google PageSpeed Insights
  ☐ Google Search Console
  ☐ Lighthouse (Chrome DevTools)
  ☐ Screaming Frog (crawl your site)
```
