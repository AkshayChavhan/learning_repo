# Middleware

Middleware runs **before requests reach your pages/routes**. It intercepts requests at the Edge, executes code, then passes control to your app or redirects. Perfect for authentication checks, URL redirects, adding security headers, and request/response manipulation — all at high speed.

## 🟢 Beginner — What it is & when it runs

**Mental model:** Middleware is a bouncer checking people at the door *before they enter the club*.

Middleware executes on every request to routes you specify, in this order:
1. Browser makes a request to `/dashboard`
2. Next.js Edge runs your middleware *first*
3. Middleware checks: "Is this request allowed?"
4. If YES → pass through to page; If NO → redirect/block

**Key rule:** Middleware runs on Edge servers (very fast, deployed globally), not on your server. It must be quick (no slow DB queries).

```javascript
// middleware.js at your project root
import { NextResponse } from 'next/server';

export function middleware(request) {
  const pathname = request.nextUrl.pathname;
  
  // Check if user has a token
  if (pathname.startsWith('/dashboard')) {
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      // No token? Redirect to login
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }
  
  // Allow through
  return NextResponse.next();
}

// Config: which routes trigger middleware?
export const config = {
  matcher: [
    '/dashboard/:path*',  // Protect dashboard and all sub-routes
    '/admin/:path*',      // Protect admin
  ],
};
```

**Output (browser):** User gets redirected to `/login`; never sees `/dashboard` without token.

## 🟡 Intermediate — Common patterns & gotchas

### Three main patterns in middleware

| Pattern | What it does | Example |
|---------|-------------|---------|
| **Auth check** | Verify user has token/permission before entering route | Redirect to login if no token |
| **Redirect** | Send old URLs to new ones (SEO-friendly with 301) | `/old-page` → `/new-page` |
| **Add headers** | Inject security headers, tracking, logging | `X-Custom-Header`, `X-Request-Path` |

### Auth check pattern

```javascript
// middleware.js
export function middleware(request) {
  const pathname = request.nextUrl.pathname;
  
  // 1. Check route
  if (pathname.startsWith('/admin')) {
    // 2. Read token from cookie
    const token = request.cookies.get('token')?.value;
    
    // 3. Validate
    if (!token) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('from', pathname); // Remember where they came from
      return NextResponse.redirect(loginUrl);
    }
    
    // 4. For role-based access, check the token
    const [role] = token.split(':'); // token format: "role:username"
    if (pathname.startsWith('/admin') && role !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }
  
  return NextResponse.next();
}
```

**Key gotcha:** Middleware is fast but simple. If you need *complex* role checks (like "does this user own this resource?"), do that in your page/server action instead. Middleware is for quick checks only.

### Redirect pattern

```javascript
// middleware.js
if (pathname === '/old-page') {
  return NextResponse.redirect(
    new URL('/new-page', request.url),
    301  // HTTP 301 = permanent redirect (SEO-friendly)
  );
}
```

**Why use middleware for redirects?** Because it happens before your page loads. Users see the new URL in the address bar; search engines recognize the redirect.

### Add headers pattern

```javascript
// middleware.js
const response = NextResponse.next();

// Add custom headers
response.headers.set('X-Middleware-Ran', 'true');
response.headers.set('X-Request-Path', pathname);

// Add security headers
response.headers.set('X-Content-Type-Options', 'nosniff');
response.headers.set('X-Frame-Options', 'DENY');

return response;
```

**Why?** Middleware runs on every request, so it's a perfect place to inject headers without touching each page. These headers reach your page via `headers()` function.

### Matcher config — which routes trigger middleware?

```javascript
export const config = {
  matcher: [
    // Protect these routes
    '/dashboard/:path*',    // /dashboard, /dashboard/anything
    '/admin/:path*',        // /admin, /admin/analytics
    '/old-page',            // Exact match
    '/((?!public|api).*)$', // Everything except /public and /api
  ],
};
```

**Key rule:** If a route isn't in `matcher`, middleware never runs for it. This keeps middleware fast.

### Two-layer approach: middleware + page logic

Middleware is fast but limited (Edge, 10–30s timeout). For detailed checks:

1. **Middleware:** Quick JWT token validation (is it valid?)
2. **Page/Server Action:** Deep business logic (does user own this resource?)

```javascript
// middleware.js - quick check
const token = request.cookies.get('token')?.value;
if (!token) return redirect('/login');

// page.jsx - detailed check  
const data = await db.query(...); // Middleware can't do this
if (data.userId !== currentUser.id) return notFound();
```

### Cookies in middleware

```javascript
// Read cookies
const token = request.cookies.get('token')?.value;

// Set cookies in response
const response = NextResponse.next();
response.cookies.set('session', 'value', {
  httpOnly: true,
  secure: true,  // HTTPS only
  maxAge: 60 * 60 * 24, // 24 hours
});
return response;
```

### Request/response in middleware

```javascript
export function middleware(request) {
  // Request info
  const pathname = request.nextUrl.pathname;
  const searchParams = request.nextUrl.searchParams;
  const method = request.method; // 'GET', 'POST', etc.
  const headers = request.headers; // All headers
  const cookies = request.cookies;
  
  // Modify response
  const response = NextResponse.next();
  response.headers.set('X-Custom', 'value');
  return response;
}
```

## 🔴 Expert — Under the hood & gotchas

### Why middleware is fast (Edge execution)

Middleware runs on Vercel Edge Network (or your Edge provider), which means:
- **Executed globally** near users → low latency
- **No cold starts** after the first request
- **Limited runtime** (10–30 seconds max per request)
- **Can't access Node.js APIs** (`fs`, database drivers, etc.)

```javascript
// ❌ This fails in middleware
import fs from 'fs';
export function middleware(request) {
  const data = fs.readFileSync('/file.txt'); // Error: fs not available on Edge
  return NextResponse.next();
}

// ❌ This fails in middleware
export async function middleware(request) {
  const user = await db.query(...); // Error: can't use Node.js database drivers
  return NextResponse.next();
}

// ✅ This works in middleware
export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  if (!token) return NextResponse.redirect(new URL('/login', request.url));
  return NextResponse.next();
}
```

### Middleware doesn't run during static prerendering

If your page reads `cookies()` or `headers()`, the build may fail. **Solution:** Set `export const instant = false` on the page to allow dynamic rendering.

```javascript
// dashboard/page.jsx
export const instant = false; // Don't prerender; this is a dynamic route

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  // ...
}
```

### Reading URL params in middleware

```javascript
// middleware.js
export function middleware(request) {
  // ✅ Works
  const pathname = request.nextUrl.pathname; // "/dashboard/user/123"
  const searchParams = request.nextUrl.searchParams.get('tab'); // query params
  
  // ❌ Doesn't exist
  // request.params is NOT available in middleware
  // (params only exist in Server Components / Route Handlers)
}
```

### Middleware execution order

If you have multiple matchers:

```javascript
export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*'],
};

// Middleware runs ONE TIME per request,
// but you can structure it to handle multiple routes
export function middleware(request) {
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // Check admin auth
  }
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    // Check dashboard auth
  }
  return NextResponse.next();
}
```

### Chaining multiple middleware

You can't truly "chain" middleware in Next.js, but you can structure one middleware to handle multiple concerns:

```javascript
export function middleware(request) {
  const pathname = request.nextUrl.pathname;
  
  // 1. Auth check
  if (!request.cookies.get('token')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  // 2. Redirect
  if (pathname === '/old') {
    return NextResponse.redirect(new URL('/new', request.url));
  }
  
  // 3. Add headers
  const response = NextResponse.next();
  response.headers.set('X-Middleware-Ran', 'true');
  return response;
}
```

### Common pitfalls

| Pitfall | Problem | Fix |
|---------|---------|-----|
| Slow DB queries in middleware | Middleware times out (10–30s limit) | Move to page/API route |
| Accessing Node.js APIs (fs, crypto library) | Fails on Edge | Use only Edge-safe APIs |
| Complex role checks | Too slow; Edge can't handle it | Do detailed checks in pages |
| Reading request body | Not available in middleware | Middleware sees headers/cookies only |
| Redirecting on every request | Performance hit | Only redirect when needed |

### Interview angle

> **Q: Why not put all authentication logic in middleware?**
>
> **A:** Middleware runs on the Edge (globally deployed), so it's fast but limited. It can do quick JWT checks, but not complex DB queries or business logic. So we layer: middleware for speed/security, pages for detailed checks.
>
> **Q: What's the difference between middleware redirects and client-side redirects?**
>
> **A:** Middleware redirects happen server-side before the page loads, so the browser URL changes immediately and SEO sees it. Client-side redirects (router.push) happen after the page renders, so search engines might index the old page first.

---

## Practical workflow

```
User visits /dashboard
  ↓
Middleware checks: "Do you have a token?"
  ├─ YES → Allow through → Page loads & shows dashboard
  └─ NO  → Redirect to /login?from=/dashboard
            (Page never loads; user goes to login)
  
User logs in → Sets token in cookie
  ↓
User visits /dashboard again
  ↓
Middleware checks: "Do you have a token?" → YES
  ↓
Middleware also checks: "Is your role 'admin'?"
  ├─ YES (admin) → Allow through
  └─ NO  (user)  → Redirect to /unauthorized

User logs out → Clears token from cookie
  ↓
Next request to /dashboard
  ↓
Middleware checks: "Do you have a token?" → NO
  ↓
Redirect to /login (back to start)
```
