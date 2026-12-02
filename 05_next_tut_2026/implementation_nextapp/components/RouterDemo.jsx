"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function RouterDemo() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("");

  const goToDashboard = () => {
    setStatus("→ router.push('/dashboard')");
    router.push("/dashboard");
  };

  const goBack = () => {
    setStatus("← router.back()");
    router.back();
  };

  const updateSort = () => {
    const params = new URLSearchParams(searchParams);
    params.set("sort", "newest");
    router.replace(`${pathname}?${params}`);
    setStatus(`✓ Updated query: sort=newest`);
  };

  const refresh = () => {
    setStatus("↻ router.refresh()");
    router.refresh();
  };

  return (
    <section>
      <h3>useRouter Demo</h3>

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <button onClick={goToDashboard}>push("/dashboard")</button>
        <button onClick={goBack}>back()</button>
        <button onClick={updateSort}>Set sort=newest</button>
        <button onClick={refresh}>refresh()</button>
      </div>

      {status && <p style={{ color: "green", fontWeight: "bold" }}>{status}</p>}

      <details>
        <summary>What each does</summary>
        <ul>
          <li>
            <strong>push:</strong> navigate and add to history
          </li>
          <li>
            <strong>back:</strong> go to previous page
          </li>
          <li>
            <strong>replace:</strong> navigate without adding to history
          </li>
          <li>
            <strong>refresh:</strong> re-render server components, keep state
          </li>
        </ul>
      </details>
    </section>
  );
}
