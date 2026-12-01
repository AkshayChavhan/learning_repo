"use client";

import { useState } from "react";
import Link from "next/link";

// Error boundary for the error-demo segment
// Catches errors from this segment and all children

export default function ErrorBoundary({ error, reset }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        padding: "30px",
        backgroundColor: "#fee",
        border: "2px solid #c33",
        borderRadius: "8px",
        margin: "20px",
      }}
    >
      <h2 style={{ color: "#c33" }}>⚠️ Something Went Wrong</h2>

      <p style={{ fontSize: "16px", marginBottom: "20px" }}>
        {error.message || "An unexpected error occurred"}
      </p>

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <button
          onClick={() => reset()}
          style={{
            padding: "10px 20px",
            backgroundColor: "#0070f3",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          🔄 Try Again
        </button>

        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            padding: "10px 20px",
            backgroundColor: "#666",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          {expanded ? "Hide" : "Show"} Details
        </button>

        <Link href="/error-demo">
          <button
            style={{
              padding: "10px 20px",
              backgroundColor: "#999",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Back to Demo
          </button>
        </Link>
      </div>

      {expanded && (
        <details style={{ marginTop: "20px" }}>
          <summary style={{ cursor: "pointer", fontWeight: "bold" }}>
            Technical Details
          </summary>
          <pre
            style={{
              backgroundColor: "#f5f5f5",
              padding: "15px",
              borderRadius: "5px",
              marginTop: "10px",
              overflow: "auto",
            }}
          >
            {error.stack}
          </pre>
        </details>
      )}

      <div
        style={{
          marginTop: "30px",
          padding: "15px",
          backgroundColor: "#f0f0f0",
          borderRadius: "5px",
        }}
      >
        <h3>How Error Boundaries Work</h3>
        <ul>
          <li>This error.jsx caught the error from a child component</li>
          <li>The "Try Again" button calls reset() to re-render the segment</li>
          <li>The error is logged on the client (in production, send to Sentry or similar)</li>
          <li>
            Errors in the root layout are caught by <code>global-error.jsx</code> instead
          </li>
        </ul>
      </div>
    </div>
  );
}
