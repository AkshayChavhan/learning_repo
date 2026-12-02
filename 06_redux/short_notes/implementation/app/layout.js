// STEP 4 — Wrap the app. layout.js stays a Server Component;
// only StoreProvider (and its children's hooks) run on the client.
import StoreProvider from './StoreProvider';

export const metadata = { title: 'Redux + Next.js (smallest)' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui', padding: 24 }}>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
