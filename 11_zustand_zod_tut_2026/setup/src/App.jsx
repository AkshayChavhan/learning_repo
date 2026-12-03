// src/App.jsx
import { useState } from "react";
import { z } from "zod";
import { userSchema } from "./schemas/userSchema";
import { useUserStore } from "./store/useUserStore";
import "./App.css";

export default function App() {
  const [errors, setErrors] = useState({});

  // Select only what you need → component re-renders only when it changes
  const users = useUserStore((s) => s.users);
  const addUser = useUserStore((s) => s.addUser);
  const removeUser = useUserStore((s) => s.removeUser);

  function handleSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));

    const result = userSchema.safeParse(data); // never throws
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors); // { name: ["..."], ... }
      return;
    }

    addUser(result.data); // validated + typed data goes into the store
    setErrors({});
    e.target.reset();
  }

  return (
    <main>
      <h1>Zustand + Zod</h1>

      <form onSubmit={handleSubmit} noValidate>
        <input name="name" placeholder="Name" />
        {errors.name && <p className="error">{errors.name[0]}</p>}

        <input name="email" placeholder="Email" />
        {errors.email && <p className="error">{errors.email[0]}</p>}

        <input name="age" placeholder="Age" type="number" />
        {errors.age && <p className="error">{errors.age[0]}</p>}

        <button type="submit">Add user</button>
      </form>

      <ul>
        {users.map((u) => (
          <li key={u.id}>
            {u.name} ({u.email}, {u.age})
            <button onClick={() => removeUser(u.id)}>✕</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
