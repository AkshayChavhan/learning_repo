"use client";

import { useFormStatus } from "react-dom";

// Shows pending state while form is submitting
export default function SubmitButton({ children = "Submit", disabled = false }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      style={{
        opacity: pending ? 0.6 : 1,
        cursor: pending ? "not-allowed" : "pointer",
      }}
    >
      {pending ? `${children}...` : children}
    </button>
  );
}
