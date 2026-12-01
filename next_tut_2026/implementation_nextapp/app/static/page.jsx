// This page demonstrates cache: "force-cache" (SSG).
// The result is cached at build time and never changes unless revalidated or redeployed.

export default async function StaticPage() {
  "use cache";

  // force-cache: cached at build time, served as static HTML forever.
  const res = await fetch("https://jsonplaceholder.typicode.com/users/1", {
    cache: "force-cache",
  });
  const user = await res.json();

  const builtAt = new Date().toISOString();

  return (
    <>
      <h1>Static Page (SSG with force-cache)</h1>

      <h2>User from API (force-cache)</h2>
      <ul>
        <li>
          <strong>Name:</strong> {user.name}
        </li>
        <li>
          <strong>Email:</strong> {user.email}
        </li>
        <li>
          <strong>Company:</strong> {user.company.name}
        </li>
      </ul>

      <h2>Timing</h2>
      <ul>
        <li>
          <strong>Page built at:</strong> <code>{builtAt}</code>
        </li>
        <li>
          <strong>Response Date header:</strong> <code>{res.headers.get("date")}</code>
        </li>
      </ul>

      <h2>How it works</h2>
      <p>
        <code>cache: "force-cache"</code> means:
      </p>
      <ul>
        <li>The fetch result is computed once at build time (or at first request on-demand).</li>
        <li>The result is saved as static HTML in the build output.</li>
        <li>Every request serves the same HTML — no fetch happens on subsequent requests.</li>
        <li>Use this for data that never changes: about pages, terms, documentation.</li>
      </ul>

      <h2>Comparison</h2>
      <table>
        <thead>
          <tr>
            <th>Strategy</th>
            <th>Fetch happens</th>
            <th>Cache lives</th>
            <th>Use for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>force-cache</code>
            </td>
            <td>At build time</td>
            <td>Forever (until redeploy)</td>
            <td>Static content: about, terms</td>
          </tr>
          <tr>
            <td>
              <code>revalidate: 3600</code>
            </td>
            <td>At build, then every 3600s in background</td>
            <td>3600 seconds</td>
            <td>Mostly-static: product prices</td>
          </tr>
          <tr>
            <td>
              <code>no-store</code>
            </td>
            <td>Every request</td>
            <td>None</td>
            <td>Fresh data: user dashboard</td>
          </tr>
        </tbody>
      </table>

      <p>
        💡 <strong>Tip:</strong> refresh this page; the timestamp and user data should not change.
      </p>
    </>
  );
}
