import Link from "next/link";
import { notFound } from "next/navigation";

// Demo of not-found() for 404s
// Allow dynamic rendering since this uses params

export const instant = false;

const items = [
  { id: "1", title: "Item 1", description: "Public item" },
  { id: "2", title: "Item 2", description: "Public item" },
];

export default async function ItemPage({ params }) {
  const { id } = await params;

  // Check if item exists
  const item = items.find((i) => i.id === id);

  if (!item) {
    // Render not-found.jsx instead of throwing an error
    notFound();
  }

  // Check permissions (example: "admin-only" ID)
  if (id === "admin-only") {
    // This is a server error (permission denied), not a 404
    throw new Error("Access denied: This item requires admin permissions");
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>{item.title}</h1>
      <p>{item.description}</p>

      <h2>Try These IDs</h2>
      <ul>
        <li>
          <Link href="/error-demo/items/1">1</Link> — Exists (renders item)
        </li>
        <li>
          <Link href="/error-demo/items/999">999</Link> — Doesn't exist (renders not-found.jsx)
        </li>
        <li>
          <Link href="/error-demo/items/admin-only">admin-only</Link> — Permission denied (throws
          error → error.jsx)
        </li>
      </ul>

      <h2>notFound() vs throw Error()</h2>
      <table>
        <tbody>
          <tr>
            <td>
              <strong>notFound()</strong>
            </td>
            <td>Use when data doesn't exist → 404 → not-found.jsx</td>
          </tr>
          <tr>
            <td>
              <strong>throw Error()</strong>
            </td>
            <td>Use when something went wrong → 500 → error.jsx</td>
          </tr>
        </tbody>
      </table>

      <p>
        <Link href="/error-demo">← Back to Error Demo</Link>
      </p>
    </div>
  );
}
