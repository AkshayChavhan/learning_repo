import Link from "next/link";

// Rendered when notFound() is called in /error-demo/items/[id]/page.jsx

export default function ItemNotFound() {
  return (
    <div style={{ padding: "20px" }}>
      <h1>404 - Item Not Found</h1>

      <p>
        The item you're looking for doesn't exist. This page is rendered by{" "}
        <code>not-found.jsx</code> when <code>notFound()</code> is called.
      </p>

      <h2>Difference from error.jsx</h2>
      <ul>
        <li>
          <strong>not-found.jsx:</strong> Shows when data doesn't exist (404)
        </li>
        <li>
          <strong>error.jsx:</strong> Shows when something went wrong (500)
        </li>
      </ul>

      <p>
        <Link href="/error-demo">← Back to Error Demo</Link>
      </p>
    </div>
  );
}
