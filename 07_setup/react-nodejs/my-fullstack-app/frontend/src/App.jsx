// frontend/src/App.jsx
import { useEffect, useState } from "react";

export default function App() {
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/hello")                  // proxied to :4000
      .then(r => r.json())
      .then(d => setMsg(d.message));
  }, []);

  return <h1>{msg || "Loading..."}</h1>;
}
