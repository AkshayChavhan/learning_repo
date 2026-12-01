import Link from "next/link";

// Demo page showing different error scenarios

export default async function ErrorDemoPage() {
  return (
    <>
      <h1>Error Handling Demo</h1>

      <h2>Try These Scenarios</h2>

      <table>
        <thead>
          <tr>
            <th>Scenario</th>
            <th>What Happens</th>
            <th>Link</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Throw error</td>
            <td>Caught by error.jsx boundary</td>
            <td>
              <Link href="/error-demo/throw-error">Try it</Link>
            </td>
          </tr>
          <tr>
            <td>Not found (404)</td>
            <td>Renders not-found.jsx</td>
            <td>
              <Link href="/error-demo/items/nonexistent">Try it</Link>
            </td>
          </tr>
          <tr>
            <td>Try/catch</td>
            <td>Manual error handling</td>
            <td>
              <Link href="/error-demo/try-catch">Try it</Link>
            </td>
          </tr>
          <tr>
            <td>Permission denied</td>
            <td>Throws error (not 404)</td>
            <td>
              <Link href="/error-demo/items/admin-only">Try it</Link>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Error Handling in Next.js</h2>

      <h3>1. Error Boundaries: `error.jsx`</h3>
      <p>
        Catches errors in the segment and all children. The nearest <code>error.jsx</code> wins.
      </p>
      <pre>
{`// app/error-demo/error.jsx
"use client";

export default function Error({ error, reset }) {
  return (
    <div>
      <h2>Something went wrong</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}`}
      </pre>

      <h3>2. Not Found: `not-found.jsx`</h3>
      <p>
        Shows when <code>notFound()</code> is called. For 404s, not errors.
      </p>
      <pre>
{`// app/error-demo/items/[id]/not-found.jsx
export default function ItemNotFound() {
  return <h1>Item Not Found (404)</h1>;
}`}
      </pre>

      <h3>3. Throw Error vs notFound()</h3>
      <ul>
        <li>
          <strong>notFound()</strong> — Use when data doesn't exist (404)
        </li>
        <li>
          <strong>throw Error()</strong> — Use when something went wrong (500)
        </li>
      </ul>

      <h3>4. Try/Catch</h3>
      <p>
        Manually handle errors. Useful when you want specific error handling, not a full error
        boundary.
      </p>
      <pre>
{`export default async function Page() {
  let data = null;
  let error = null;

  try {
    data = await fetchData();
  } catch (err) {
    error = err.message;
  }

  if (error) return <p>Error: {error}</p>;
  return <div>{data}</div>;
}`}
      </pre>

      <h2>Error Boundary Tree</h2>
      <p>
        Errors bubble up to the nearest <code>error.jsx</code>. If none, they go to{" "}
        <code>global-error.jsx</code>.
      </p>
      <pre>
{`app/
├── global-error.jsx (catches root errors)
├── layout.jsx
└── error-demo/
    ├── error.jsx (catches errors in this segment + children)
    ├── page.jsx
    ├── throw-error/
    │   └── page.jsx (throws error → caught by /error-demo/error.jsx)
    └── items/
        ├── [id]/
        │   ├── page.jsx
        │   └── not-found.jsx (renders when notFound() is called)
        └── not-found.jsx (fallback for /items/*)
`}
      </pre>

      <p>
        <Link href="/">← Back to Home</Link>
      </p>
    </>
  );
}
