'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    // Clear token cookie by setting max-age=0
    document.cookie = 'token=; path=/; max-age=0';

    // Show logout message then redirect
    setTimeout(() => {
      router.push('/auth-demo');
    }, 2000);
  }, [router]);

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>🚪 Logged Out</h1>

      <div style={{ backgroundColor: '#dfd', padding: '15px', borderRadius: '5px', marginBottom: '20px' }}>
        <h2>✅ Successfully Logged Out</h2>
        <p>Your token has been cleared. Redirecting...</p>
      </div>

      <h2>What Happened</h2>
      <ol>
        <li>You clicked logout</li>
        <li>Your token cookie was deleted (max-age=0)</li>
        <li>Middleware will now block your access to /dashboard and /admin</li>
        <li>Next request to protected routes will redirect to login</li>
      </ol>

      <h2>Try This</h2>
      <p>
        <Link href="/auth-demo/dashboard">Try visiting /dashboard</Link> after logout — you'll be redirected to login!
      </p>

      <h2>How Logout Works</h2>
      <ul>
        <li>Cookie is set with <code>max-age=0</code> (expires immediately)</li>
        <li>Browser removes the cookie from storage</li>
        <li>Next request won't include the token</li>
        <li>Middleware checks: "Do you have a token?" → NO → Redirect to login</li>
      </ul>

      <p style={{ marginTop: '30px' }}>
        <Link href="/auth-demo/login">← Login Again</Link>
      </p>
    </div>
  );
}
