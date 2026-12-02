import Link from "next/link";

// Demo of redirect()
// Note: redirect() can't be shown interactively on a page (it throws and navigates).
// This page explains how to use it.

export default function RedirectPage() {
  return (
    <>
      <h1>redirect() Function</h1>

      <h2>What it does</h2>
      <p>
        <code>redirect()</code> sends the user to another page. It works by throwing a special error,
        so it stops execution immediately — no need for <code>return</code>.
      </p>

      <h2>Basic Example</h2>
      <div style={{ backgroundColor: "#f5f5f5", padding: "15px", borderRadius: "5px", fontFamily: "monospace" }}>
        <pre>{`import { redirect } from "next/navigation";

export default async function Profile({ params }) {
  const { id } = await params;
  const user = await getUser(id);

  if (!user) {
    redirect("/login");  // ← stops here, navigates to /login
  }

  return <h1>{user.name}</h1>;
}`}</pre>
      </div>

      <h2>When to use each redirect</h2>
      <table>
        <thead>
          <tr>
            <th>Situation</th>
            <th>Use</th>
            <th>HTTP Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Server Component or Route Handler</td>
            <td>
              <code>redirect()</code>
            </td>
            <td>307</td>
          </tr>
          <tr>
            <td>After a Server Action</td>
            <td>
              <code>redirect()</code>
            </td>
            <td>303 (or client nav with JS)</td>
          </tr>
          <tr>
            <td>URL has permanently moved</td>
            <td>
              <code>permanentRedirect()</code>
            </td>
            <td>308</td>
          </tr>
          <tr>
            <td>Click handler or event</td>
            <td>
              <code>router.push()</code>
            </td>
            <td>None (client-side)</td>
          </tr>
          <tr>
            <td>Known paths, before rendering</td>
            <td>
              <code>redirects</code> in <code>next.config</code>
            </td>
            <td>307 or 308</td>
          </tr>
        </tbody>
      </table>

      <h2>Important: Keep redirect() outside try/catch</h2>
      <div style={{ backgroundColor: "#ffe6e6", padding: "15px", borderRadius: "5px" }}>
        <p>
          <strong>❌ Wrong:</strong>
        </p>
        <code
          style={{
            display: "block",
            backgroundColor: "#fff",
            padding: "10px",
            borderLeft: "3px solid #cc0000",
          }}
        >
          try {`\n`}
          {`  `}await save();{`\n`}
          {`  `}redirect("/posts");{`\n`}
          {`\n`}
          catch (e) {`\n`}
          {`  `}// redirect() error gets swallowed!{`\n`}
          {`}`}
        </code>
        <p>
          <strong>✅ Right:</strong>
        </p>
        <code
          style={{
            display: "block",
            backgroundColor: "#fff",
            padding: "10px",
            borderLeft: "3px solid #00aa00",
          }}
        >
          try {`\n`}
          {`  `}await save();{`\n`}
          {`\n`}
          catch (e) {`\n`}
          {`  `}return {`\{`} error: "Could not save" {`\}`};{`\n`}
          {`\n`}
          {`}`}redirect("/posts");  // ← outside try
        </code>
      </div>

      <h2>How it works</h2>
      <ul>
        <li>
          <code>redirect()</code> <strong>throws a NEXT_REDIRECT error</strong>
        </li>
        <li>
          Next.js catches it and sends an HTTP redirect response (307/308)
        </li>
        <li>
          The browser follows the redirect automatically
        </li>
        <li>
          If a <code>catch</code> block catches it, the redirect is lost
        </li>
      </ul>

      <h2>Related Functions</h2>
      <ul>
        <li>
          <code>permanentRedirect()</code> — use when a URL has moved for good (308 status)
        </li>
        <li>
          <code>router.push()</code> — use in event handlers or client components
        </li>
        <li>
          <code>NextResponse.redirect()</code> — use in Middleware for conditional redirects
        </li>
      </ul>

      <p>
        <Link href="/navigation">← Back to Navigation</Link>
      </p>
    </>
  );
}
