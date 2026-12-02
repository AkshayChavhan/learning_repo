import Link from 'next/link';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export const instant = false;

const JWT_SECRET = process.env.JWT_SECRET || 'demo-secret-key-change-in-production';

export default async function TokenInfoPage() {
  let decoded = null;
  let error = '';
  let token = '';

  try {
    const cookieStore = await cookies();
    token = cookieStore.get('token')?.value;

    if (!token) {
      return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
          <h1>📋 Token Information</h1>
          <p>❌ No token found. Please <Link href="/auth-demo/login">login first</Link>.</p>
        </div>
      );
    }

    // Decode and verify token
    decoded = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    error = err.message;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        <h1>❌ Invalid Token</h1>
        <p style={{ color: 'red' }}>{error}</p>
        <p>Please <Link href="/auth-demo/login">login again</Link>.</p>
      </div>
    );
  }

  // Parse JWT parts
  const [header, payload, signature] = token.split('.');
  const decodedHeader = JSON.parse(Buffer.from(header, 'base64').toString());
  const decodedPayload = JSON.parse(Buffer.from(payload, 'base64').toString());

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <h1>📋 JWT Token Information</h1>

      <div style={{ backgroundColor: '#dfd', padding: '15px', borderRadius: '5px', marginBottom: '20px' }}>
        <h2>✅ Token Structure Explained</h2>
        <p>Your JWT token has 3 parts: header.payload.signature</p>
        <p>⚠️ Anyone can decode header and payload, but only the server can verify the signature.</p>
      </div>

      <h2>Part 1: Header (Base64 Decoded)</h2>
      <pre
        style={{
          backgroundColor: '#f5f5f5',
          padding: '15px',
          borderRadius: '5px',
          overflow: 'auto',
        }}
      >
        {JSON.stringify(decodedHeader, null, 2)}
      </pre>
      <p>
        <strong>Meaning:</strong> This token uses HS256 (HMAC-SHA256) algorithm and is a JWT type.
      </p>

      <h2>Part 2: Payload (Base64 Decoded)</h2>
      <pre
        style={{
          backgroundColor: '#f5f5f5',
          padding: '15px',
          borderRadius: '5px',
          overflow: 'auto',
        }}
      >
        {JSON.stringify(decodedPayload, null, 2)}
      </pre>
      <p>
        <strong>Meaning:</strong> This is your actual user data embedded in the token. Everyone can read this!
      </p>

      <h2>Part 3: Signature</h2>
      <pre
        style={{
          backgroundColor: '#f5f5f5',
          padding: '15px',
          borderRadius: '5px',
          overflow: 'auto',
          wordBreak: 'break-all',
        }}
      >
        {signature}
      </pre>
      <p>
        <strong>Meaning:</strong> This is HMAC-SHA256(header + payload + SECRET_KEY). Only the server can create this
        because only the server knows the SECRET_KEY.
      </p>

      <h2>How Signature Verification Works</h2>
      <ol>
        <li>Server receives your token</li>
        <li>Server extracts header + payload</li>
        <li>Server calculates: HMAC-SHA256(header + payload + SECRET_KEY)</li>
        <li>Server compares calculated signature with your signature
          <ul>
            <li>Match → Token is real ✅</li>
            <li>Mismatch → Token is forged ❌</li>
          </ul>
        </li>
      </ol>

      <h2>Security Key Points</h2>
      <ul>
        <li>
          <strong>Payload is readable:</strong> Anyone can base64 decode it. That's why we don't store passwords or
          credit cards here.
        </li>
        <li>
          <strong>Signature proves authenticity:</strong> Attackers can read the payload but can't forge a valid
          signature without the SECRET_KEY.
        </li>
        <li>
          <strong>Expiry is important:</strong> <code>exp: {decodedPayload.exp}</code> means this token expires at that
          timestamp. After that, it's invalid.
        </li>
        <li>
          <strong>Issued at time:</strong> <code>iat: {decodedPayload.iat}</code> shows when the token was created.
        </li>
      </ul>

      <h2>Your Token Claims</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
            <th style={{ textAlign: 'left', padding: '10px' }}>Claim</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Value</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Meaning</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <code>userId</code>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{decodedPayload.userId}</code>
            </td>
            <td style={{ padding: '10px' }}>Your unique ID in the system</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <code>email</code>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{decodedPayload.email}</code>
            </td>
            <td style={{ padding: '10px' }}>Your login email</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <code>role</code>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{decodedPayload.role}</code>
            </td>
            <td style={{ padding: '10px' }}>Your permission level (admin, user, viewer)</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <code>name</code>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{decodedPayload.name}</code>
            </td>
            <td style={{ padding: '10px' }}>Your display name</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <code>iat</code>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{decodedPayload.iat}</code>
            </td>
            <td style={{ padding: '10px' }}>Issued at (Unix timestamp)</td>
          </tr>
          <tr>
            <td style={{ padding: '10px' }}>
              <code>exp</code>
            </td>
            <td style={{ padding: '10px' }}>
              <code>{decodedPayload.exp}</code>
            </td>
            <td style={{ padding: '10px' }}>
              Expires at (Unix timestamp) = {new Date(decodedPayload.exp * 1000).toLocaleString()}
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Try This</h2>
      <ul>
        <li>
          Copy your full token and paste it into <a href="https://jwt.io" target="_blank" rel="noopener noreferrer">jwt.io</a> to see it decoded
        </li>
        <li>
          Try modifying the payload (change role to "admin") — the signature will no longer match
        </li>
      </ul>

      <h2>Full Token</h2>
      <pre
        style={{
          backgroundColor: '#f5f5f5',
          padding: '15px',
          borderRadius: '5px',
          overflow: 'auto',
          wordBreak: 'break-all',
          fontSize: '12px',
          marginTop: '15px',
        }}
      >
        {token}
      </pre>

      <p style={{ marginTop: '30px' }}>
        <Link href="/auth-demo">← Back to Auth Demo</Link>
      </p>
    </div>
  );
}
