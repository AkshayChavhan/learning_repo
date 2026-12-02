"use client";

import { useState } from "react";

// In production, install SWR: npm install swr
// For now, we simulate it with a custom hook for demo purposes.

// Custom hook simulating SWR behavior (without the library):
// In real code, use: import useSWR from 'swr';
function useSimulatedSWR(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect runs on client only (not on server).
  if (typeof window !== "undefined" && loading && !data && !error) {
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => {
        setError(e);
        setLoading(false);
      });
  }

  return { data, loading, error };
}

export default function UserOrdersWithSWR() {
  // This runs in the browser only.
  // The data is fetched client-side, not on the server.
  // Perfect for user-specific, real-time, or login-only data.

  const { data: users, loading, error } = useSimulatedSWR(
    "https://jsonplaceholder.typicode.com/users?_limit=3"
  );

  return (
    <section>
      <h3>Users (fetched client-side with SWR pattern)</h3>

      {loading && <p>Loading users...</p>}
      {error && <p>Error: {error.message}</p>}
      {users && (
        <ul>
          {users.map((user) => (
            <li key={user.id}>
              <strong>{user.name}</strong> ({user.email})
            </li>
          ))}
        </ul>
      )}

      <details>
        <summary>How this works</summary>
        <ul>
          <li>
            This is a <code>"use client"</code> component (runs in the browser).
          </li>
          <li>
            The fetch happens after hydration, using a hook like SWR (or{" "}
            <code>useEffect</code> + <code>useState</code>).
          </li>
          <li>
            Use this for:
            <ul>
              <li>User-specific data (after login)</li>
              <li>Real-time updates (polling or WebSocket)</li>
              <li>Interactive forms with live validation</li>
            </ul>
          </li>
          <li>
            In production, install and use the real SWR library:
            <pre>npm install swr</pre>
            <pre>{`import useSWR from 'swr';
const fetcher = url => fetch(url).then(r => r.json());
const { data, error, isLoading } = useSWR(url, fetcher);`}</pre>
          </li>
        </ul>
      </details>
    </section>
  );
}
