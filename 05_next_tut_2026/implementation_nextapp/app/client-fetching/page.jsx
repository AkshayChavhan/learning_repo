import { Suspense } from "react";
import UserOrdersWithSWR from "@/components/UserOrdersWithSWR";
import { getCachedPostsWithMemo } from "@/lib/cached";

// Demo page showing:
// 1. Server-side caching with unstable_cache
// 2. Client-side fetching with SWR (in a client component)

async function ServerCachedData() {
  const posts = await getCachedPostsWithMemo();
  return (
    <section>
      <h3>Posts (server-side cached with unstable_cache)</h3>
      <ul>
        {posts.map((p) => (
          <li key={p.id}>{p.title}</li>
        ))}
      </ul>
      <details>
        <summary>What is unstable_cache?</summary>
        <p>
          <code>unstable_cache</code> wraps a function (like a Prisma query) with caching.
        </p>
        <ul>
          <li>Takes a function, a cache key, and options (tags + revalidate time).</li>
          <li>Useful for DB queries that don't use "use cache" syntax.</li>
          <li>
            Returns a cached function that runs once per cache interval, not on every request.
          </li>
        </ul>
        <p>
          Check the terminal when you load this page — you should see{" "}
          <code>getCachedPostsWithMemo: computing...</code> once per 60-second interval.
        </p>
      </details>
    </section>
  );
}

export default function ClientFetchingPage() {
  return (
    <>
      <h1>Client-Side Fetching & unstable_cache Demo</h1>

      <h2>When to use each</h2>
      <table>
        <thead>
          <tr>
            <th>Strategy</th>
            <th>Runs where</th>
            <th>Use for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>Server Components</strong> with <code>await fetch</code>
            </td>
            <td>Server at build/request time</td>
            <td>Data shared by all users: blog posts, products</td>
          </tr>
          <tr>
            <td>
              <strong>unstable_cache</strong> (wraps Prisma, etc.)
            </td>
            <td>Server at request time</td>
            <td>DB queries that need caching (Prisma doesn't use "use cache")</td>
          </tr>
          <tr>
            <td>
              <strong>Client Components</strong> with <code>useEffect</code> or SWR
            </td>
            <td>Browser after hydration</td>
            <td>User-specific data: dashboard, orders, real-time updates</td>
          </tr>
        </tbody>
      </table>

      <h2>Demo 1: Server-side unstable_cache</h2>
      <Suspense fallback={<p>Loading server-cached posts...</p>}>
        <ServerCachedData />
      </Suspense>

      <h2>Demo 2: Client-side SWR</h2>
      <p>
        This component runs in the browser. It fetches after the page loads.
      </p>
      <Suspense fallback={<p>Loading client component...</p>}>
        <UserOrdersWithSWR />
      </Suspense>

      <h2>Key differences</h2>
      <ul>
        <li>
          <strong>Server caching:</strong> all users see the same cached data, reduced API calls.
        </li>
        <li>
          <strong>Client fetching:</strong> each user gets personalized data, happens in their
          browser.
        </li>
        <li>
          Server caching is cheaper (one API call for 1000 users). Client fetching is fresher
          (always up-to-date per user).
        </li>
      </ul>

      <h2>Gotchas</h2>
      <ul>
        <li>
          <strong>unstable_cache</strong> (older API) may change in future Next.js versions.
          Check the docs for your version.
        </li>
        <li>
          <strong>SWR (or useEffect)</strong> runs in the browser, so the HTML is sent before
          data loads. Users see a loading state first.
        </li>
        <li>
          <strong>Server Components</strong> wait for data before sending HTML. Slower TTFB
          (Time To First Byte) but faster FCP (First Contentful Paint).
        </li>
      </ul>

      <h2>See also</h2>
      <ul>
        <li>
          <code>/cache</code> — per-fetch <code>revalidate</code> and tags
        </li>
        <li>
          <code>/static</code> — <code>cache: "force-cache"</code>
        </li>
        <li>
          <code>/dynamic</code> — route-level config
        </li>
        <li>
          <code>/memoization</code> — request deduplication
        </li>
      </ul>
    </>
  );
}
