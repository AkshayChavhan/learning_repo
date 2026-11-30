import Link from "next/link";

// Demo page for navigation concepts from 05_navigation.md

export default function NavigationPage() {
  return (
    <>
      <h1>Navigation Demo</h1>

      <h2>Types of Links</h2>

      <table>
        <thead>
          <tr>
            <th>Link Type</th>
            <th>Example</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Static route</td>
            <td>
              <Link href="/about">About</Link>
            </td>
            <td>Fixed path</td>
          </tr>
          <tr>
            <td>Dynamic route</td>
            <td>
              <Link href={`/posts/1`}>Post 1</Link>
            </td>
            <td>Using template literal</td>
          </tr>
          <tr>
            <td>Query string</td>
            <td>
              <Link href="/navigation/search?q=next">Search: next</Link>
            </td>
            <td>With ?query=value</td>
          </tr>
          <tr>
            <td>Hash/anchor</td>
            <td>
              <Link href="/navigation/search#features">Jump to #features</Link>
            </td>
            <td>Scroll to element</td>
          </tr>
        </tbody>
      </table>

      <h2>&lt;Link&gt; vs &lt;a&gt;</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
        <div>
          <h3>&lt;Link&gt; (use this)</h3>
          <ul>
            <li>✅ No full page reload</li>
            <li>✅ Shared layout stays mounted</li>
            <li>✅ Prefetches in production</li>
            <li>✅ For internal pages</li>
          </ul>
          <p>
            <Link href="/about">Link to /about</Link>
          </p>
        </div>

        <div>
          <h3>&lt;a&gt; (use sparingly)</h3>
          <ul>
            <li>❌ Full page reload</li>
            <li>❌ Layout state is lost</li>
            <li>❌ No prefetch</li>
            <li>✅ For external sites</li>
          </ul>
          <p>
            <a href="https://nextjs.org">External link</a>
          </p>
        </div>
      </div>

      <h2>Related Pages</h2>
      <ul>
        <li>
          <Link href="/navigation/links">/navigation/links</Link> — href formats
        </li>
        <li>
          <Link href="/navigation/router">/navigation/router</Link> — useRouter &amp; hooks
        </li>
        <li>
          <Link href="/navigation/search">/navigation/search</Link> — query strings
        </li>
        <li>
          <Link href="/navigation/redirect">/navigation/redirect</Link> — redirect()
        </li>
      </ul>

      <h2>Key Concepts</h2>
      <ul>
        <li>
          <strong>&lt;Link&gt;</strong> — normal links (default choice)
        </li>
        <li>
          <strong>useRouter</strong> — navigate from code
        </li>
        <li>
          <strong>usePathname</strong> — read current path (for active links)
        </li>
        <li>
          <strong>useSearchParams</strong> — read query string
        </li>
        <li>
          <strong>searchParams prop</strong> — server-side query string access
        </li>
        <li>
          <strong>redirect()</strong> — send user to another page
        </li>
      </ul>
    </>
  );
}
