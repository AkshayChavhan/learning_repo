"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

// Demo login page - creates a token and sets it as a cookie

function LoginFormContent({ from }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Simple demo auth (don't do this in production!)
      const isAdmin = username === "admin" && password === "admin";
      const isUser = username && password; // Any non-empty password works for users

      if (!isUser) {
        setError("Please enter username and password");
        setLoading(false);
        return;
      }

      // Create demo token (format: "role:username")
      const role = isAdmin ? "admin" : "user";
      const token = `${role}:${username}`;

      // Set token as cookie
      const response = await fetch("/middleware-demo/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      if (response.ok) {
        // Redirect to dashboard or the page they tried to visit
        router.push(from || "/middleware-demo/dashboard");
      } else {
        setError("Login failed");
      }
    } catch (err) {
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", padding: "20px" }}>
      <h1>🔐 Middleware Demo Login</h1>

      {from && (
        <div style={{ backgroundColor: "#ddf", padding: "10px", borderRadius: "5px", marginBottom: "15px" }}>
          <p>
            <strong>You were redirected from:</strong> <code>{from}</code>
          </p>
          <p>Middleware blocked access because you weren't logged in.</p>
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: "15px" }}>
          <label>
            <strong>Username</strong>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              style={{ width: "100%", padding: "8px", marginTop: "5px" }}
            />
          </label>
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>
            <strong>Password</strong>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              style={{ width: "100%", padding: "8px", marginTop: "5px" }}
            />
          </label>
        </div>

        {error && <p style={{ color: "red", marginBottom: "15px" }}>❌ {error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px",
            backgroundColor: "#0070f3",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <h2>Demo Accounts</h2>
      <table style={{ width: "100%", marginTop: "20px" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #ddd" }}>
            <th style={{ textAlign: "left", padding: "10px" }}>Username</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Password</th>
            <th style={{ textAlign: "left", padding: "10px" }}>Role</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>
              <code>admin</code>
            </td>
            <td style={{ padding: "10px" }}>
              <code>admin</code>
            </td>
            <td style={{ padding: "10px" }}>👑 Admin</td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>
              <code>user</code>
            </td>
            <td style={{ padding: "10px" }}>anything</td>
            <td style={{ padding: "10px" }}>👤 User</td>
          </tr>
        </tbody>
      </table>

      <h2>What Happens</h2>
      <ol>
        <li>You enter username and password</li>
        <li>Click "Login"</li>
        <li>Token is created: <code>role:username</code></li>
        <li>Token is stored in a cookie</li>
        <li>You're redirected to dashboard (or the page you tried to visit)</li>
        <li>Middleware checks the cookie and allows access ✅</li>
      </ol>

      <p style={{ marginTop: "20px" }}>
        <Link href="/middleware-demo">← Back to Middleware Demo</Link>
      </p>
    </div>
  );
}

function LoginPageWrapper() {
  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  return <LoginFormContent from={from} />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ padding: "20px" }}>Loading...</div>}>
      <LoginPageWrapper />
    </Suspense>
  );
}
