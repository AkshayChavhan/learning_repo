import Link from "next/link";

// This page demonstrates throwing an error to trigger the error.jsx boundary
// In production, errors would come from failed API calls, database queries, etc.

export default async function ThrowErrorPage() {
  // For this demo, we won't actually throw here (it blocks prerendering)
  // In a real app, errors from async operations would be caught:
  // const data = await fetch(...);  // If fails, throws → caught by error.jsx

  return (
    <div style={{ padding: "20px" }}>
      <h1>Error Boundary Demo</h1>

      <div style={{ backgroundColor: "#fcc", padding: "15px", borderRadius: "5px" }}>
        <h2>How Errors are Caught</h2>
        <p>
          This page demonstrates how <code>error.jsx</code> boundaries catch errors from child
          components and async operations.
        </p>
      </div>

      <h2>Examples of What Throws Errors</h2>
      <ul>
        <li>
          <strong>Failed API calls:</strong>
          <code>const data = await fetch(url);  // If fails, throws</code>
        </li>
        <li>
          <strong>Database errors:</strong>
          <code>const user = await db.user.findUnique(...);  // If fails, throws</code>
        </li>
        <li>
          <strong>Validation errors:</strong>
          <code>if (!data) throw new Error("Invalid data");</code>
        </li>
        <li>
          <strong>Permission errors:</strong>
          <code>if (!hasPermission) throw new Error("Access denied");</code>
        </li>
      </ul>

      <h2>The Error Flow</h2>
      <ol>
        <li>Error is thrown in a child component</li>
        <li>
          The nearest <code>error.jsx</code> boundary catches it (at <code>/error-demo/error.jsx</code>)
        </li>
        <li>Error boundary renders error UI with the error message</li>
        <li>User clicks "Try Again" to reset and retry</li>
      </ol>

      <p>
        In practice, visit <Link href="/error-demo/items/admin-only">/error-demo/items/admin-only</Link> to
        see an actual error being caught!
      </p>

      <p>
        <Link href="/error-demo">← Back to Error Demo</Link>
      </p>
    </div>
  );
}
