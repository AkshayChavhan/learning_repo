import Link from "next/link";

// Demo of try/catch: manual error handling instead of throwing to error.jsx

async function fetchData(shouldFail) {
  if (shouldFail) {
    throw new Error("Simulated API failure");
  }
  return { message: "Data loaded successfully", timestamp: new Date().toISOString() };
}

export default async function TryCatchPage() {
  let data = null;
  let error = null;

  try {
    // Simulate an API call that might fail
    data = await fetchData(true);
  } catch (err) {
    error = err.message;
  }

  if (error) {
    return (
      <div style={{ padding: "20px" }}>
        <h1>Try/Catch Error Handling</h1>

        <div style={{ backgroundColor: "#fcc", padding: "15px", borderRadius: "5px" }}>
          <h2>❌ Error Caught with try/catch</h2>
          <p style={{ fontSize: "16px" }}>{error}</p>
        </div>

        <h2>What Happened</h2>
        <ul>
          <li>This page used try/catch to handle the error manually</li>
          <li>Instead of throwing, it caught the error and showed a fallback UI</li>
          <li>The page didn't navigate to error.jsx</li>
          <li>Use try/catch when you want specific error handling for one part of the page</li>
        </ul>

        <h2>try/catch vs error.jsx</h2>
        <table>
          <thead>
            <tr>
              <th>Approach</th>
              <th>Use When</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>throw Error()</strong>
              </td>
              <td>You want a consistent error UI for the whole segment</td>
            </tr>
            <tr>
              <td>
                <strong>try/catch</strong>
              </td>
              <td>You want specific error handling for just this part of the page</td>
            </tr>
          </tbody>
        </table>

        <p>
          <Link href="/error-demo">← Back to Error Demo</Link>
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>Try/Catch (Success)</h1>
      <div style={{ backgroundColor: "#cfc", padding: "15px", borderRadius: "5px" }}>
        <h2>✅ Data Loaded</h2>
        <p>{data.message}</p>
        <p>Timestamp: {data.timestamp}</p>
      </div>
      <p>
        <Link href="/error-demo">← Back to Error Demo</Link>
      </p>
    </div>
  );
}
