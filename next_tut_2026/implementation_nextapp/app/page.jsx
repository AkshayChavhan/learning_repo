import Link from "next/link";
import { getPosts } from "@/lib/posts";

// Server Component (default): async + await, no useEffect needed.
export default async function Home() {
  const posts = await getPosts();

  return (
    <>
      <h1>Home</h1>
      <p>Latest posts (fetched on the server):</p>
      <ul>
        {posts.slice(0, 2).map((post) => (
          <li key={post.id}>
            <Link href={`/posts/${post.id}`}>{post.title}</Link>
          </li>
        ))}
      </ul>

      <h2>Data Fetching Examples</h2>
      <ul>
        <li><Link href="/cache">Caching lab</Link> — revalidate, tags, updateTag, revalidatePath</li>
        <li><Link href="/static">Static (force-cache)</Link> — SSG with cache: &quot;force-cache&quot;</li>
        <li><Link href="/dynamic">Dynamic routes</Link> — route-level export const revalidate/dynamic</li>
        <li><Link href="/memoization">Request memoization</Link> — deduplication in one render</li>
        <li><Link href="/client-fetching">Client-side & unstable_cache</Link> — SWR + DB caching</li>
      </ul>

      <h2>Navigation Examples</h2>
      <ul>
        <li><Link href="/navigation">Navigation</Link> — &lt;Link&gt;, useRouter, hooks</li>
        <li><Link href="/navigation/links">/navigation/links</Link> — href formats (static, dynamic, query, hash)</li>
        <li><Link href="/navigation/router">/navigation/router</Link> — useRouter, usePathname, navigation methods</li>
        <li><Link href="/navigation/search">/navigation/search</Link> — searchParams (server), useSearchParams (client)</li>
        <li><Link href="/navigation/redirect">/navigation/redirect</Link> — redirect() function</li>
      </ul>

      <h2>Server Actions Examples</h2>
      <ul>
        <li><Link href="/actions/server-actions">Server Actions</Link> — forms, validation, revalidation, redirect</li>
      </ul>

      <h2>Error Handling Examples</h2>
      <ul>
        <li><Link href="/error-demo">Error Handling</Link> — error.jsx, not-found.jsx, try/catch</li>
      </ul>

      <h2>Middleware Examples</h2>
      <ul>
        <li><Link href="/middleware-demo">Middleware</Link> — auth checks, redirects, headers, role-based access</li>
      </ul>

      <h2>Authentication Examples</h2>
      <ul>
        <li><Link href="/auth-demo">Authentication</Link> — JWT tokens, login/logout, role-based access, token verification</li>
      </ul>

      <h2>Performance Examples</h2>
      <ul>
        <li><Link href="/performance-demo">Performance</Link> — Image optimization, code splitting, ISR vs SSR, Web Vitals monitoring</li>
      </ul>

      <h2>SEO & Meta Tags Examples</h2>
      <ul>
        <li><Link href="/seo-demo">SEO & Meta Tags</Link> — Static/dynamic metadata, Open Graph, structured data, rich snippets</li>
      </ul>

      <h2>Route handlers (open in browser)</h2>
      <ul>
        <li><a href="/api/hello">/api/hello</a></li>
        <li><a href="/api/posts">/api/posts</a></li>
        <li><a href="/api/posts/1">/api/posts/1</a></li>
      </ul>
    </>
  );
}
