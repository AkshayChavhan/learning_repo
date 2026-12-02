"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// Logout page - clears the token cookie

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    // Clear token cookie by setting it to empty with past date
    document.cookie = "demo-token=; path=/; max-age=0";

    // Show logout message then redirect
    setTimeout(() => {
      router.push("/middleware-demo");
    }, 2000);
  }, [router]);

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h1>🚪 Logged Out</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Successfully Logged Out</h2>
        <p>Your token has been cleared. Redirecting...</p>
      </div>

      <h2>What Happened</h2>
      <ol>
        <li>You clicked logout</li>
        <li>Your token cookie was deleted</li>
        <li>Middleware will now block your access to /dashboard and /admin</li>
        <li>You'll be redirected to login if you try to visit them</li>
      </ol>

      <h2>Try This</h2>
      <p>
        <Link href="/middleware-demo/dashboard">Try visiting /dashboard</Link> after logout — you'll be redirected to login!
      </p>

      <p style={{ marginTop: "30px" }}>
        <Link href="/middleware-demo">← Back to Middleware Demo</Link>
      </p>
    </div>
  );
}
