import { Suspense } from "react";
import { getDemoTimestamp } from "@/lib/cached";

// Demonstrates request memoization: identical fetch calls in the same render pass deduplicate.
// In this example, we simulate it by calling getDemoTimestamp() twice in one component tree.
// In Next.js, identical fetch(url) calls are memoized automatically — only one real request runs.

async function Demo1() {
  const ts1 = await getDemoTimestamp();
  return <p>Call 1: {ts1}</p>;
}

async function Demo2() {
  const ts2 = await getDemoTimestamp();
  return <p>Call 2: {ts2}</p>;
}

async function Demo3() {
  // If we await them sequentially, they run separately (unless memoized).
  const ts1 = await getDemoTimestamp();
  const ts2 = await getDemoTimestamp();
  return (
    <p>
      Sequential in same function: {ts1} and {ts2}
    </p>
  );
}

export default function MemoizationPage() {
  return (
    <>
      <h1>Request Memoization Demo</h1>

      <h2>How it works</h2>
      <p>
        In Next.js, identical <code>fetch(url)</code> calls within one render pass are automatically
        memoized. Only the <strong>first</strong> request runs; duplicates reuse the result.
      </p>

      <h2>Open terminal and watch logs</h2>
      <p>
        You should see <code>getDemoTimestamp: computing...</code> printed only
        <strong>twice</strong> (in Demo1 and Demo2), not four times.
      </p>

      <h2>Demo: same function, different components</h2>
      <Suspense fallback={<p>Loading Demo1...</p>}>
        <Demo1 />
      </Suspense>
      <Suspense fallback={<p>Loading Demo2...</p>}>
        <Demo2 />
      </Suspense>

      <h2>Demo: same function, twice in one component</h2>
      <Suspense fallback={<p>Loading Demo3...</p>}>
        <Demo3 />
      </Suspense>

      <h2>Notes</h2>
      <ul>
        <li>
          Request memoization only applies within a <strong>single render pass</strong>.
        </li>
        <li>Different users or different requests do not share memoization.</li>
        <li>
          Only applies to <code>fetch()</code> (HTTP). Prisma, DB connections, etc. must be wrapped
          with <code>unstable_cache</code> separately.
        </li>
        <li>
          In <strong>dev mode</strong> (<code>npm run dev</code>), you may see more logs because
          requests aren't always memoized. Use <code>next build && next start</code> to test
          production behavior.
        </li>
      </ul>
    </>
  );
}
