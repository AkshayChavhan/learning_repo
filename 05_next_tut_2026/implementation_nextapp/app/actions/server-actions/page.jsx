import Link from "next/link";
import FormWithServerAction from "@/components/FormWithServerAction";
import SubmitButton from "@/components/SubmitButton";
import { basicAction, createPost, subscribeEmail, loginDemo } from "../serverActions";

// Demo of Server Actions from 06_server_actions.md

export default function ServerActionsPage() {
  return (
    <>
      <h1>Server Actions Demo</h1>

      <h2>What are Server Actions?</h2>
      <p>
        Server Actions are async functions marked with <code>"use server"</code> that run on the
        server and can be called from forms or buttons.
      </p>
      <ul>
        <li>No need to write API routes</li>
        <li>Forms work even without JavaScript</li>
        <li>Automatic form data handling</li>
        <li>Data flows both ways (input → server → output)</li>
      </ul>

      <h2>Demo 1: Basic Form</h2>
      <FormWithServerAction
        action={basicAction}
        title="Simple Form with Validation"
      >
        <input
          name="title"
          placeholder="Enter a title"
          required
        />
        <SubmitButton>Validate</SubmitButton>
      </FormWithServerAction>

      <h2>Demo 2: Create Post (with Revalidation)</h2>
      <FormWithServerAction
        action={createPost}
        title="Create a New Post"
      >
        <div>
          <input
            name="title"
            placeholder="Post title (min 3 chars)"
            required
          />
        </div>
        <div style={{ marginTop: "10px" }}>
          <textarea
            name="body"
            placeholder="Post body (min 10 chars)"
            rows={4}
            required
          />
        </div>
        <SubmitButton>Create Post</SubmitButton>
      </FormWithServerAction>

      <h2>Demo 3: Email Subscription</h2>
      <FormWithServerAction
        action={subscribeEmail}
        title="Subscribe to Newsletter"
      >
        <input
          name="email"
          type="email"
          placeholder="your@email.com"
          required
        />
        <SubmitButton>Subscribe</SubmitButton>
      </FormWithServerAction>

      <h2>Demo 4: Login (with Redirect)</h2>
      <FormWithServerAction
        action={loginDemo}
        title="Demo Login (use: demo / password)"
      >
        <div>
          <input
            name="username"
            placeholder="Username"
            required
          />
        </div>
        <div style={{ marginTop: "10px" }}>
          <input
            name="password"
            type="password"
            placeholder="Password"
            required
          />
        </div>
        <SubmitButton>Login</SubmitButton>
      </FormWithServerAction>

      <h2>How They Work</h2>
      <table>
        <thead>
          <tr>
            <th>Step</th>
            <th>What Happens</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1. User fills form</td>
            <td>HTML form with input fields</td>
          </tr>
          <tr>
            <td>2. User clicks submit</td>
            <td>Form data is collected automatically</td>
          </tr>
          <tr>
            <td>3. Server Action runs</td>
            <td>Receives FormData, validates, saves to DB</td>
          </tr>
          <tr>
            <td>4. Return result</td>
            <td>Success, error, or redirect</td>
          </tr>
          <tr>
            <td>5. UI updates</td>
            <td>Show message or navigate</td>
          </tr>
        </tbody>
      </table>

      <h2>Key Features</h2>
      <ul>
        <li>
          <strong>No API route needed</strong> — write the function once, use it from forms
        </li>
        <li>
          <strong>Progressive enhancement</strong> — forms work with JS off
        </li>
        <li>
          <strong>Type-safe</strong> — if using TypeScript
        </li>
        <li>
          <strong>Automatic validation</strong> — validate on server, no network overhead
        </li>
        <li>
          <strong>Revalidation</strong> — call <code>revalidatePath()</code> to refresh caches
        </li>
        <li>
          <strong>Redirect after action</strong> — send user to new page on success
        </li>
      </ul>

      <h2>Related Concepts</h2>
      <ul>
        <li>
          <code>useFormStatus()</code> — shows pending state while form is submitting
        </li>
        <li>
          <code>useActionState()</code> — binds action to form state (Next 15+)
        </li>
        <li>
          <code>revalidatePath()</code> — refresh cache for one page after mutation
        </li>
        <li>
          <code>revalidateTag()</code> — refresh cache for all data with that tag
        </li>
        <li>
          <code>redirect()</code> — send user to another page after action completes
        </li>
      </ul>

      <p>
        <Link href="/">← Back to Home</Link>
      </p>
    </>
  );
}
