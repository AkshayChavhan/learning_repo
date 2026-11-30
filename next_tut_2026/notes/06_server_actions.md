# 06: Server Actions

> **Server Actions** let forms and buttons run code on the server without writing an API route.
> They're async functions marked with `"use server"`, called directly from components.
> No `fetch()` needed. Data flows both ways: form data in, response back.

---

## 📌 Quick Reference

| Concept | Where | Use it for |
|---------|-------|-----------|
| **Server Action** | `"use server"` function in a file | Running code on the server (DB writes, etc.) |
| **Form submit** | `<form action={serverAction}>` | Submitting forms without `fetch` or `onClick` |
| **Calling directly** | `onClick={() => action()}` | Calling from buttons or events |
| **Return value** | `const result = await action()` | Getting data back from the server |
| **Error handling** | `try/catch` around the call | Catching server errors |
| **Revalidation** | `revalidatePath()` or `revalidateTag()` | Refreshing cached data after a mutation |
| **Redirect** | `redirect()` after the action | Sending user to a new page after success |

---

## 🟢 Beginner

### What is a Server Action?

A Server Action is an async function that runs **on the server**, not the browser.

```jsx
// app/actions.js
"use server";

export async function addPost(formData) {
  const title = formData.get("title")?.toString();
  console.log("Server received:", title);  // logs on server, not browser
  return { success: true };
}
```

```jsx
// app/page.jsx (Server or Client Component)
import { addPost } from "@/app/actions";

export default function Page() {
  return (
    <form action={addPost}>
      <input name="title" placeholder="Title" />
      <button type="submit">Add</button>
    </form>
  );
}
```

| Part | Behavior |
|------|----------|
| `"use server"` at top | Everything in this file is server-side. No browser JS. |
| `export async function` | The function is a Server Action. Can be called from forms or buttons. |
| `formData.get("title")` | Reads form field by name. Standard `FormData` API. |
| `<form action={addPost}>` | On submit, the action runs on the server. No `fetch` needed. |

### Where `"use server"` can go

```jsx
// Option 1: Whole file is server
// app/actions.js
"use server";
export async function saveUser(formData) { ... }

// Option 2: Inline on a function (in a client component)
// app/page.jsx
export default function Page() {
  async function saveUser(formData) {
    "use server";
    // runs on server
  }
  return <form action={saveUser}>...</form>;
}
```

> **Rule:** a file with `"use server"` at the top can't have `"use client"`. Pick one.

### Form vs Button

```jsx
// Form: auto-submits with <input name="..."> values
<form action={saveUser}>
  <input name="name" placeholder="Your name" />
  <button type="submit">Save</button>
</form>

// Button: call directly, no form
<button onClick={() => deleteUser(5)}>Delete</button>

// Button with FormData (manual)
<button onClick={() => {
  const data = new FormData();
  data.append("id", "5");
  deleteUser(data);
}}>Delete</button>
```

---

## 🟡 Intermediate

### Getting data back

Server Actions can return data to the caller.

```jsx
"use server";
export async function validate(formData) {
  const email = formData.get("email");
  const exists = await checkEmail(email);  // DB call
  if (exists) {
    return { error: "Email already taken" };
  }
  return { success: true };
}
```

```jsx
"use client";
import { validate } from "@/app/actions";

export default function SignupForm() {
  const [result, setResult] = useState(null);

  async function handleSubmit(formData) {
    const res = await validate(formData);
    setResult(res);
  }

  return (
    <form action={handleSubmit}>
      <input name="email" type="email" />
      <button type="submit">Sign up</button>
      {result?.error && <p style={{ color: "red" }}>{result.error}</p>}
    </form>
  );
}
```

### useFormStatus: show pending state

Shows loading state while the form is submitting.

```jsx
"use client";
import { useFormStatus } from "react-dom";

export default function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending}>
      {pending ? "Saving..." : "Save"}
    </button>
  );
}
```

| Prop | Meaning |
|-----|---------|
| `pending` | `true` while the form action is running |

### Revalidate after a mutation

After creating/updating/deleting, refresh the cache so users see fresh data.

```jsx
"use server";
import { revalidatePath, revalidateTag } from "next/cache";

export async function addPost(formData) {
  const title = formData.get("title");
  
  // Save to DB
  await db.post.create({ data: { title } });
  
  // Refresh the /posts page cache
  revalidatePath("/posts");
  
  // Or refresh by tag
  revalidateTag("posts");
}
```

| Function | Clears |
|----------|--------|
| `revalidatePath("/posts")` | Cache for one page |
| `revalidateTag("posts")` | All fetches tagged "posts", across all pages |

### Redirect after success

Send the user to a new page after the action completes.

```jsx
"use server";
import { redirect } from "next/navigation";

export async function login(formData) {
  const username = formData.get("username");
  const password = formData.get("password");
  
  const user = await authenticate(username, password);
  if (!user) {
    return { error: "Invalid credentials" };
  }
  
  // Redirect after success
  redirect("/dashboard");
}
```

> **Important:** `redirect()` throws an error, so it stops execution. No code after it runs.

### Error handling

Errors thrown in Server Actions are caught and sent to the client.

```jsx
"use server";
export async function deletePost(id) {
  const post = await db.post.findUnique({ where: { id } });
  if (!post) {
    throw new Error("Post not found");
  }
  await db.post.delete({ where: { id } });
}
```

```jsx
"use client";
export default function DeleteButton({ postId }) {
  async function handleDelete() {
    try {
      await deletePost(postId);
      alert("Deleted!");
    } catch (err) {
      alert("Error: " + err.message);
    }
  }
  return <button onClick={handleDelete}>Delete</button>;
}
```

---

## 🔴 Expert

### Progressive Enhancement

A form with a Server Action works even if JavaScript fails: it submits to the server as a normal HTTP request.

```jsx
// This works with JS off (accessible)
<form action={submitForm}>
  <input name="email" type="email" required />
  <button type="submit">Subscribe</button>
</form>

// JavaScript adds: return value handling, optimistic UI, loading states
```

### useFormState (deprecated, use useActionState in Next 15+)

Binds a Server Action to a form and tracks state.

```jsx
"use client";
import { useActionState } from "react-dom";  // Next 15+

export default function Form() {
  const [state, formAction, isPending] = useActionState(submitAction, null);

  return (
    <form action={formAction}>
      <input name="title" />
      <button disabled={isPending}>
        {isPending ? "Saving..." : "Save"}
      </button>
      {state?.error && <p>{state.error}</p>}
      {state?.success && <p>Saved!</p>}
    </form>
  );
}
```

### Secure: Server-only secrets

Secrets are never sent to the browser.

```jsx
// app/actions.js
"use server";

export async function charge(amount) {
  // process.env.STRIPE_SECRET is never visible to the browser
  const result = await stripe.charges.create({
    amount,
    currency: "usd",
    source: "tok_visa",
  });
  return { success: true };
}
```

### Validation & Input Sanitization

Always validate inputs; never trust the client.

```jsx
"use server";

export async function saveEmail(formData) {
  const email = formData.get("email")?.toString().trim();
  
  // Validate
  if (!email || !email.includes("@")) {
    return { error: "Invalid email" };
  }
  
  // Sanitize (prevent injection)
  if (email.length > 255) {
    return { error: "Email too long" };
  }
  
  await db.user.update({ data: { email } });
  return { success: true };
}
```

### Calling Server Actions from other Server Actions

```jsx
"use server";

export async function step1(formData) {
  // Do something
  const result = await step2(formData);  // Call another action
  return result;
}

async function step2(formData) {
  "use server";
  // Do more
}
```

### Sequential vs Parallel

```jsx
// SEQUENTIAL: waits for each
const user = await fetchUser();
const posts = await fetchPosts();  // waits for user first

// PARALLEL: starts together
const [user, posts] = await Promise.all([
  fetchUser(),
  fetchPosts(),
]);
```

### Common Mistakes

| Mistake | Fix |
|---------|-----|
| Calling a Server Action from a Server Component page directly (not in a handler) | Wrap in a `useCallback` or define it in `actions.js` |
| Forgetting `await` when calling the action | Always `await` Server Action calls |
| Trying to use browser APIs (`localStorage`) in a Server Action | Only use server-side APIs |
| Not validating input | Always validate; assume the client is compromised |
| Forgetting to revalidate after a mutation | Call `revalidatePath()` or `revalidateTag()` |

---

## ⚠️ Common Mistakes

| Mistake | Fix |
|---------|-----|
| `"use server"` and `"use client"` in same file | Choose one or the other |
| Calling `redirect()` inside `try/catch` | Call it after the try block (it throws) |
| Not handling the return value | `const res = await action(); if (res.error) ...` |
| Using `useFormStatus` outside a form | It only works inside `<form action={...}>` |
| Forgetting to revalidate after creating/updating data | Cache stays old; call `revalidatePath()` |

---

## 🎯 Interview Quick Answers

| Question | Short answer |
|----------|--------------|
| What is a Server Action? | An async function marked with `"use server"` that runs on the server and can be called from forms or buttons. |
| When do you use `revalidatePath` vs `revalidateTag`? | Use `revalidatePath` for one page, `revalidateTag` for data that appears on multiple pages. |
| How do you show a loading state? | Use `useFormStatus()` to get `pending` state from the form. |
| Can a form work without JavaScript? | Yes! Forms with Server Actions work with JS off (progressive enhancement). |
| What's the difference between form action and onClick? | Form action auto-submits all form fields. onClick requires you to gather the data manually. |
| How do you get data back from a Server Action? | `await` it and check the return value: `const result = await action()`. |
| Are Server Actions secure? | Yes, secrets stay on the server. But always validate inputs. |

---

## ✅ Key Takeaways

- **Server Actions** are `"use server"` async functions called from forms or buttons.
- Use `<form action={action}>` for forms, `onClick={() => action()}` for buttons.
- Get data back with `await` and check the return value.
- Show loading with `useFormStatus()`.
- Always validate inputs.
- After mutations, call `revalidatePath()` or `revalidateTag()` to refresh the cache.
- Forms work without JavaScript (progressive enhancement).

---

## 📚 Sources

Checked against Next.js 16.4.6 bundled docs:

- [Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- [useFormStatus](https://nextjs.org/docs/app/api-reference/functions/use-form-status)
- [useActionState](https://nextjs.org/docs/app/api-reference/functions/use-action-state)
- [revalidatePath / revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidate)
- [Data Mutations](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
