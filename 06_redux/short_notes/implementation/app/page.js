// Server Component page — it can't use Redux hooks, but it can render a Client Component that does.
import Counter from './Counter';

export default function Home() {
  return (
    <main>
      <h1>Redux Toolkit + Next.js App Router</h1>
      <Counter />
    </main>
  );
}
