"use client";

import { useState } from "react";
import SubmitButton from "./SubmitButton";

// Generic form wrapper that handles Server Action results
export default function FormWithServerAction({
  action,
  onSuccess,
  children,
  title
}) {
  const [result, setResult] = useState(null);

  async function handleSubmit(formData) {
    setResult(null);
    const response = await action(formData);
    setResult(response);

    // Clear form if success
    if (response.success) {
      formData.entries().forEach(([key]) => {
        const input = document.querySelector(`[name="${key}"]`);
        if (input) input.value = "";
      });
      onSuccess?.(response);
    }
  }

  return (
    <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
      {title && <h3>{title}</h3>}
      <form action={handleSubmit}>
        {children}
      </form>

      {result?.error && (
        <p style={{ color: "red", marginTop: "10px" }}>
          ❌ {result.error}
        </p>
      )}
      {result?.success && (
        <p style={{ color: "green", marginTop: "10px" }}>
          ✅ {result.message || "Success!"}
        </p>
      )}
    </div>
  );
}
