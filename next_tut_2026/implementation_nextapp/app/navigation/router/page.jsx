import Link from "next/link";
import { Suspense } from "react";
import RouterDemo from "@/components/RouterDemo";

// Demo of useRouter hooks

export default function RouterPage() {
  return (
    <>
      <h1>useRouter & Navigation Hooks</h1>

      <h2>Try It</h2>
      <Suspense fallback={<p>Loading demo...</p>}>
        <RouterDemo />
      </Suspense>

      <h2>useRouter Methods</h2>
      <table>
        <thead>
          <tr>
            <th>Method</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>push("/path")</code>
            </td>
            <td>Navigate to /path and add to history. Back goes to current page.</td>
          </tr>
          <tr>
            <td>
              <code>replace("/path")</code>
            </td>
            <td>Navigate to /path WITHOUT adding to history. Back skips it.</td>
          </tr>
          <tr>
            <td>
              <code>back()</code>
            </td>
            <td>Go to the previous page in history</td>
          </tr>
          <tr>
            <td>
              <code>forward()</code>
            </td>
            <td>Go to the next page in history</td>
          </tr>
          <tr>
            <td>
              <code>refresh()</code>
            </td>
            <td>Re-render server components. Keeps useState and scroll position.</td>
          </tr>
          <tr>
            <td>
              <code>prefetch("/path")</code>
            </td>
            <td>Load a route in the background. Production only.</td>
          </tr>
        </tbody>
      </table>

      <h2>Navigation Hooks</h2>
      <table>
        <thead>
          <tr>
            <th>Hook</th>
            <th>Import from</th>
            <th>Use it for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>useRouter()</code>
            </td>
            <td>
              <code>next/navigation</code>
            </td>
            <td>Navigating programmatically</td>
          </tr>
          <tr>
            <td>
              <code>usePathname()</code>
            </td>
            <td>
              <code>next/navigation</code>
            </td>
            <td>Reading current path (e.g., for active links)</td>
          </tr>
          <tr>
            <td>
              <code>useSearchParams()</code>
            </td>
            <td>
              <code>next/navigation</code>
            </td>
            <td>Reading query string in a client component</td>
          </tr>
        </tbody>
      </table>

      <h2>push vs replace</h2>
      <div style={{ backgroundColor: "#f5f5f5", padding: "15px", borderRadius: "5px" }}>
        <p>
          <strong>History after push:</strong>
        </p>
        <code>/a → /b → /c</code>
        <br />
        <span style={{ fontSize: "0.9em", color: "#666" }}>Back button goes to /b</span>
        <br />
        <br />
        <p>
          <strong>History after replace:</strong>
        </p>
        <code>/a → /c</code>
        <br />
        <span style={{ fontSize: "0.9em", color: "#666" }}>Back button goes to /a (/b was replaced)</span>
      </div>

      <h2>When to use</h2>
      <ul>
        <li>
          Use <strong>&lt;Link&gt;</strong> for normal links (default)
        </li>
        <li>
          Use <strong>useRouter</strong> when code/logic decides when to navigate (e.g., after a form
          submit)
        </li>
        <li>
          Use <strong>usePathname</strong> for active link styling
        </li>
      </ul>

      <p>
        <Link href="/navigation">← Back to Navigation</Link>
      </p>
    </>
  );
}
