'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function LoginFormContent({ from }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/auth-demo/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        // Login successful, token is now in httpOnly cookie
        router.push(from || '/auth-demo/dashboard');
      } else {
        const data = await response.json();
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px' }}>
      <h1>🔐 Authentication Demo Login</h1>

      {from && (
        <div style={{ backgroundColor: '#ddf', padding: '10px', borderRadius: '5px', marginBottom: '15px' }}>
          <p>
            <strong>You were redirected from:</strong> <code>{from}</code>
          </p>
          <p>Middleware requires authentication to access this page.</p>
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: '15px' }}>
          <label>
            <strong>Email</strong>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>
            <strong>Password</strong>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </label>
        </div>

        {error && <p style={{ color: 'red', marginBottom: '15px' }}>❌ {error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <h2>Demo Accounts</h2>
      <table style={{ width: '100%', marginTop: '20px' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #ddd' }}>
            <th style={{ textAlign: 'left', padding: '10px' }}>Email</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Password</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Role</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <code>admin@example.com</code>
            </td>
            <td style={{ padding: '10px' }}>
              <code>admin123</code>
            </td>
            <td style={{ padding: '10px' }}>👑 Admin</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <code>user@example.com</code>
            </td>
            <td style={{ padding: '10px' }}>
              <code>user123</code>
            </td>
            <td style={{ padding: '10px' }}>👤 User</td>
          </tr>
          <tr>
            <td style={{ padding: '10px' }}>
              <code>viewer@example.com</code>
            </td>
            <td style={{ padding: '10px' }}>
              <code>viewer123</code>
            </td>
            <td style={{ padding: '10px' }}>👁️ Viewer</td>
          </tr>
        </tbody>
      </table>

      <h2>How it works</h2>
      <ol>
        <li>Enter email and password</li>
        <li>Click "Login"</li>
        <li>Server verifies credentials against demo database</li>
        <li>Server creates JWT token with user data + role</li>
        <li>Token is stored in httpOnly cookie</li>
        <li>You're redirected to dashboard</li>
        <li>Middleware verifies token on protected routes</li>
      </ol>

      <p style={{ marginTop: '20px' }}>
        <Link href="/auth-demo">← Back to Auth Demo</Link>
      </p>
    </div>
  );
}

function LoginPageWrapper() {
  const searchParams = useSearchParams();
  const from = searchParams.get('from');
  return <LoginFormContent from={from} />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ padding: '20px' }}>Loading...</div>}>
      <LoginPageWrapper />
    </Suspense>
  );
}
