import Link from "next/link";

// Demo of different href formats

export default function LinksPage() {
  const posts = [
    { id: 1, title: "What is Next.js?" },
    { id: 2, title: "Routing" },
  ];

  return (
    <>
      <h1>Different href Formats</h1>

      <table>
        <thead>
          <tr>
            <th>Format</th>
            <th>Example</th>
            <th>Goes to</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Static</td>
            <td>
              <code>href="/about"</code>
            </td>
            <td>
              <Link href="/about">/about</Link>
            </td>
          </tr>

          <tr>
            <td>Dynamic (string)</td>
            <td>
              <code>href=&#123;`/posts/$&#123;post.id&#125;`&#125;</code>
            </td>
            <td>
              <Link href={`/posts/1`}>/posts/1</Link>
            </td>
          </tr>

          <tr>
            <td>Query string</td>
            <td>
              <code>href="/posts?sort=new"</code>
            </td>
            <td>
              <Link href="/posts?sort=new">/posts?sort=new</Link>
            </td>
          </tr>

          <tr>
            <td>Hash (anchor)</td>
            <td>
              <code>href="/about#team"</code>
            </td>
            <td>
              <Link href="/about#team">/about (scroll to #team)</Link>
            </td>
          </tr>

          <tr>
            <td>Object form</td>
            <td>
              <code>{`href={{ pathname: "/about", query: { name: "test" } }}`}</code>
            </td>
            <td>
              <Link href={{ pathname: "/about", query: { name: "test" } }}>
                /about?name=test
              </Link>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Dynamic Routes Example</h2>
      <p>Posts (dynamic href):</p>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/posts/${post.id}`}>{post.title}</Link>
          </li>
        ))}
      </ul>

      <h2>Query Strings Example</h2>
      <p>Filters:</p>
      <ul>
        <li>
          <Link href="/navigation/search?q=next">Search: next</Link>
        </li>
        <li>
          <Link href="/navigation/search?category=tutorial">Category: tutorial</Link>
        </li>
        <li>
          <Link href="/navigation/search?q=next&category=tutorial">
            Both filters
          </Link>
        </li>
      </ul>

      <h2>Notes</h2>
      <ul>
        <li>
          Always use template literals for dynamic routes: <code>href=&#123;`/posts/$&#123;id&#125;`&#125;</code>
        </li>
        <li>
          Query strings are preserved when navigating, unless you replace them
        </li>
        <li>
          Hashes (#section) scroll to the matching <code>id</code> on the new page
        </li>
      </ul>

      <p>
        <Link href="/navigation">← Back to Navigation</Link>
      </p>
    </>
  );
}
