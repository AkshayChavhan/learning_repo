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

      <h2>Route handlers (open in browser)</h2>
      <ul>
        <li><a href="/api/hello">/api/hello</a></li>
        <li><a href="/api/posts">/api/posts</a></li>
        <li><a href="/api/posts/1">/api/posts/1</a></li>
      </ul>
    </>
  );
}
