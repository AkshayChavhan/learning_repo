// Route-level config: export const dynamic
// (In newer Next.js with cacheComponents enabled, use "use cache" and cacheLife instead)

// NOTE: These configs are from the older caching model (Next.js 15).
// The app uses cacheComponents: true in next.config.mjs, so the new model ("use cache") applies.
// See /cache and /client-fetching for the newer syntax with "use cache" and cacheLife().

export default async function DynamicPage() {
  "use cache";

  const now = new Date().toISOString();

  return (
    <>
      <h1>Route-Level Config Demo</h1>

      <h2>Current time</h2>
      <p>
        <code>{now}</code>
      </p>

      <h2>Rendered route config</h2>
      <p>This page has:</p>
      <pre>export const revalidate = 60;</pre>

      <h2>What this does</h2>
      <ul>
        <li>
          The page is <strong>rendered at build time</strong>.
        </li>
        <li>
          The HTML is served as a <strong>static cached page</strong>.
        </li>
        <li>
          After <strong>60 seconds</strong>, Next.js re-renders the page in the background.
        </li>
        <li>
          New requests during the refresh get the stale version until it's done.
        </li>
      </ul>

      <h2>Try it</h2>
      <ol>
        <li>
          Run <code>npm run build && npm start</code> (production mode).
        </li>
        <li>
          Visit this page and note the time.
        </li>
        <li>
          Reload within 60 seconds — time should stay the same.
        </li>
        <li>
          Wait 60+ seconds and reload — time should update.
        </li>
      </ol>

      <h2>Config options</h2>
      <table>
        <thead>
          <tr>
            <th>Export</th>
            <th>Effect</th>
            <th>Use for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>revalidate = 60</code>
            </td>
            <td>ISR: static page, refresh every 60s</td>
            <td>Blog posts, product pages</td>
          </tr>
          <tr>
            <td>
              <code>revalidate = 0</code>
            </td>
            <td>SSR: always render on each request</td>
            <td>User dashboards, real-time data</td>
          </tr>
          <tr>
            <td>
              <code>revalidate = false</code>
            </td>
            <td>SSG: render once, never refresh</td>
            <td>Static sites, documentation</td>
            </tr>
            <tr>
            <td>
              <code>dynamic = "force-dynamic"</code>
            </td>
            <td>Always SSR (overrides other settings)</td>
            <td>Requires fresh data on every request</td>
          </tr>
          <tr>
            <td>
              <code>dynamic = "force-static"</code>
            </td>
            <td>Always SSG (overrides other settings)</td>
            <td>Must be fully static, no dynamic content</td>
          </tr>
        </tbody>
      </table>

      <h2>How to test different configs</h2>
      <p>Uncomment one of these at the top of this file:</p>
      <pre>
{`// Try each one:
// export const dynamic = "force-dynamic";       // SSR always
// export const dynamic = "force-static";        // SSG always
// export const revalidate = 60;                 // ISR every 60s
// export const revalidate = 0;                  // SSR always (like force-dynamic)
// export const revalidate = false;              // SSG always (like force-static)`}
      </pre>

      <h2>When does this config matter?</h2>
      <ul>
        <li>
          If a page calls <code>cookies()</code>, <code>headers()</code>, or <code>searchParams</code>
          , it's automatically forced to be <strong>dynamic</strong>. The config is overridden.
        </li>
        <li>
          If a page has a <code>revalidate = 60</code> but also calls a fetch with{" "}
          <code>no-store</code>, that fetch always runs fresh, but the HTML is still cached for 60s.
        </li>
        <li>
          With <code>dynamic = "force-static"</code>, the page must be fully static — no dynamic
          APIs allowed.
        </li>
      </ul>

      <h2>See also</h2>
      <ul>
        <li>
          <code>/cache</code> — per-fetch <code>revalidate</code> and <code>tags</code>
        </li>
        <li>
          <code>/static</code> — <code>cache: "force-cache"</code>
        </li>
        <li>
          <code>/memoization</code> — request memoization
        </li>
      </ul>
    </>
  );
}
