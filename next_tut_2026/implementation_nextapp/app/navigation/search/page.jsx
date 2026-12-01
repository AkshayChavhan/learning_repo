import Link from "next/link";
import { Suspense } from "react";

// Demo of query strings: searchParams (server) + useSearchParams (client)
// Allow dynamic rendering since query strings are runtime data
export const instant = false;

async function SearchResults({ q, category }) {
  // Simulated search
  const results = [
    { id: 1, title: "What is Next.js?", cat: "intro" },
    { id: 2, title: "Routing in Next.js", cat: "routing" },
    { id: 3, title: "Data fetching", cat: "advanced" },
    { id: 4, title: "Deployment", cat: "advanced" },
  ].filter((r) => {
    const matchQ = !q || r.title.toLowerCase().includes(q.toLowerCase());
    const matchCat = !category || r.cat === category;
    return matchQ && matchCat;
  });

  return (
    <div>
      <h3>Results</h3>
      {results.length === 0 ? (
        <p>No results found.</p>
      ) : (
        <ul>
          {results.map((r) => (
            <li key={r.id}>
              <strong>{r.title}</strong> <span style={{ color: "#999" }}>({r.cat})</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function SearchPageContent({ q, category }) {
  return (
    <>
      <h1>Search & Query Strings</h1>

      <h2>Try These URLs</h2>
      <ul>
        <li>
          <Link href="/navigation/search?q=next">/navigation/search?q=next</Link>
        </li>
        <li>
          <Link href="/navigation/search?category=advanced">/navigation/search?category=advanced</Link>
        </li>
        <li>
          <Link href="/navigation/search?q=data&category=advanced">
            /navigation/search?q=data&category=advanced
          </Link>
        </li>
      </ul>

      <h2>Current Query String</h2>
      <table>
        <tbody>
          <tr>
            <td>q=</td>
            <td>
              <code>{q || "(empty)"}</code>
            </td>
          </tr>
          <tr>
            <td>category=</td>
            <td>
              <code>{category || "(empty)"}</code>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>How to read query strings</h2>
      <table>
        <thead>
          <tr>
            <th>Where</th>
            <th>Method</th>
            <th>Use it for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Server Component (page.jsx)</td>
            <td>
              <code>const params = await searchParams;</code> (Next.js 15+)
            </td>
            <td>Fetching data on the server</td>
          </tr>
          <tr>
            <td>Client Component</td>
            <td>
              <code>const params = useSearchParams();</code> (hook)
            </td>
            <td>Client-side filtering, sorting</td>
          </tr>
        </tbody>
      </table>

      <h2>Reading values</h2>
      <div style={{ backgroundColor: "#f5f5f5", padding: "15px", borderRadius: "5px" }}>
        <p>
          <strong>Server (page.jsx):</strong>
        </p>
        <code>const {`{ q }`} = await searchParams;</code>
        <br />
        <span style={{ fontSize: "0.9em", color: "#666" }}>Returns the string value or undefined</span>
        <br />
        <br />
        <p>
          <strong>Client (useSearchParams):</strong>
        </p>
        <code>const params = useSearchParams(); params.get("q")</code>
        <br />
        <span style={{ fontSize: "0.9em", color: "#666" }}>Returns URLSearchParams object</span>
      </div>

      <h2>Results</h2>
      <Suspense fallback={<p>Searching...</p>}>
        <SearchResults q={q} category={category} />
      </Suspense>

      <h2>See also</h2>
      <ul>
        <li>
          <Link href="/navigation/router">/navigation/router</Link> — RouterDemo shows how to
          update query strings with <code>router.replace()</code>
        </li>
      </ul>

      <p>
        <Link href="/navigation">← Back to Navigation</Link>
      </p>
    </>
  );
}

export default async function SearchPage({ searchParams }) {
  // Server-side: read query string as a Promise
  const params = await searchParams;
  const q = params.q || "";
  const category = params.category || "";

  return <SearchPageContent q={q} category={category} />;
}
