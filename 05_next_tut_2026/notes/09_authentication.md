# Authentication

Authentication verifies **who you are**. After login, the server gives you a token (proof of identity) that you send with every request. The server checks the token before letting you access protected resources.

## 🟢 Beginner — What it is & the core idea

**Mental model:** Authentication = showing ID at the door. The bouncer checks it's real (login), gives you a badge (token), and you show the badge on each request instead of your ID again.

### The login flow in 6 steps

```
1. User visits /login page
2. User enters email + password in form
3. User clicks "Login" → POST /api/login with credentials
4. Server verifies password matches email
   ├─ If NO → Return error "Invalid credentials"
   └─ If YES → Create token (JWT) → Send back to client
5. Client receives token → Stores in cookie (or localStorage)
6. Client makes request to /dashboard with token in header/cookie
   → Server verifies token is valid
   → Sends back dashboard data ✅
```

### Simplest JWT example

```javascript
// 1. User logs in
// POST /api/login
// Body: { email: "user@example.com", password: "secret123" }

// 2. Server creates JWT token
// JWT format: header.payload.signature
// Payload: { userId: "123", email: "user@example.com", iat: 1700000000, exp: 1700086400 }
// Example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQ...

// 3. Server sends token back
// { token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }

// 4. Client stores token
// Cookie: Set-Cookie: token=eyJhbGc... (httpOnly, secure)

// 5. Client requests protected route
// GET /api/dashboard
// Cookie: token=eyJhbGc... (sent automatically)

// 6. Server reads token from cookie
// Verifies signature is valid
// Extracts userId from payload
// Returns user-specific data ✅
```

**Output (browser):** User sees dashboard; unauthenticated visitors see login page.

### Key components in Next.js

| Component | Responsibility |
|-----------|-----------------|
| **Login page** | HTML form with email + password inputs |
| **POST /api/login** | Verify credentials, create JWT, set cookie |
| **Middleware** | Quick check: "Do you have a token?" before each request |
| **Protected page** | Verify token signature, fetch user data |
| **Logout action** | Clear token cookie, redirect to login |

---

## 🟡 Intermediate — Common patterns & gotchas

### Token storage: Cookies vs localStorage

**httpOnly Cookie (recommended for Next.js)**
```javascript
// Server sets cookie after login
response.cookies.set('token', jwtToken, {
  httpOnly: true,  // ✅ JavaScript can't access (secure from XSS)
  secure: true,    // ✅ HTTPS only (not sent over HTTP)
  maxAge: 24 * 60 * 60, // 24 hours
  path: '/',
  sameSite: 'strict', // ✅ CSRF protection (not sent cross-site)
});
```
- ✅ Automatic with every request (browser sends it)
- ✅ Secure from XSS attacks (JS can't steal it)
- ✅ CSRF protection with sameSite
- ❌ Not great for mobile/SPA (can't control headers)

**localStorage (SPA/mobile)**
```javascript
// Client stores token after login
localStorage.setItem('token', jwtToken);

// Manual on every request
const response = await fetch('/api/data', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});
```
- ✅ Works on SPA, mobile, cross-domain
- ❌ Vulnerable to XSS (JavaScript can steal it)
- ❌ Manual management on every request
- ❌ No CSRF protection

**Best practice:** httpOnly cookies for Next.js server-rendered apps.

### JWT structure & verification

```javascript
// JWT has 3 parts: header.payload.signature

// Part 1: Header (base64 encoded)
{
  "alg": "HS256",    // Algorithm used for signature
  "typ": "JWT"
}

// Part 2: Payload (base64 encoded - NOT encrypted!)
{
  "userId": "12345",
  "email": "user@example.com",
  "role": "user",
  "iat": 1700000000,    // Issued at timestamp
  "exp": 1700086400     // Expires at timestamp (24 hours later)
}

// Part 3: Signature (HMAC-SHA256)
// HMAC(header + payload, SECRET_KEY)
// Proves the token hasn't been tampered with

// ⚠️ Important: Payload is encoded, NOT encrypted
// Anyone can decode and read the payload
// Only the server (knowing SECRET_KEY) can verify the signature
```

**Verification in code:**
```javascript
import jwt from 'jsonwebtoken';

// ❌ Wrong - just decodes, doesn't verify
const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64'));

// ✅ Correct - verifies signature
const payload = jwt.verify(token, process.env.JWT_SECRET);
```

**Key rule:** Always use `jwt.verify()`, never just decode. Attackers can forge tokens.

### Two-layer authentication in Next.js

**Layer 1: Middleware (Edge, fast)**
```javascript
// middleware.js
export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  // Can check: token exists, format is valid
  // Cannot: DB lookups, complex business logic
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*'],
};
```

**Layer 2: Page/Server Action (Node.js, detailed)**
```javascript
// dashboard/page.jsx
export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  
  // Verify token signature & extract user
  let user;
  try {
    user = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return redirect('/login');
  }
  
  // Fetch detailed user data from DB
  const userData = await db.user.findById(user.userId);
  
  // Business logic checks
  if (!userData) return notFound();
  
  return <div>Welcome, {userData.name}</div>;
}
```

### Logout pattern

```javascript
// logout/page.jsx or server action
'use server';

export async function logout() {
  // Clear token cookie by setting max-age=0
  const response = NextResponse.redirect('/login');
  response.cookies.set('token', '', { maxAge: 0 });
  return response;
}

// Or in a client component
export default function LogoutPage() {
  const router = useRouter();
  
  useEffect(() => {
    // Clear cookie
    document.cookie = 'token=; path=/; max-age=0';
    
    // Redirect
    setTimeout(() => router.push('/login'), 500);
  }, []);
}
```

### Role-based access control (RBAC)

```javascript
// Token payload contains role
// { userId: "123", role: "admin" }

// Middleware quick check
export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // Decode token (don't verify signature here - middleware is for speed)
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64'));
    
    if (payload.role !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }
  
  return NextResponse.next();
}

// Page detailed check
export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  
  // Verify signature (not just decode!)
  const user = jwt.verify(token, process.env.JWT_SECRET);
  
  if (user.role !== 'admin') {
    return notFound();
  }
  
  return <div>Admin Dashboard</div>;
}
```

### Session vs stateless JWT

| Approach | Storage | Pros | Cons |
|----------|---------|------|------|
| **Session** | Server DB (Redis) | Can revoke instantly | Requires DB lookup every request |
| **JWT** | Nowhere (token contains data) | Scales well, stateless | Can't revoke instantly (valid until expiry) |

**Choice:** JWT for modern APIs/microservices. Sessions for traditional monoliths.

---

## 🔴 Expert — Under the hood & gotchas

### Why JWT signature verification is critical

```javascript
// Scenario: Attacker intercepts token
// Original token payload: { role: "user", userId: "999" }

// ❌ Without signature verification
const payload = decodeBase64(token.split('.')[1]);
// Attacker changes: { role: "admin", userId: "999" }
// Re-encodes and uses fake token
// Server trusts it! Attacker is now admin ❌

// ✅ With signature verification
const payload = jwt.verify(token, SECRET_KEY);
// Server checks: does signature match payload + SECRET_KEY?
// Attacker changed payload → signature no longer matches
// Server rejects token ✅
```

**The signature is:** `HMAC-SHA256(header + payload + SECRET_KEY)`

Only the server knows SECRET_KEY, so only the server can create valid signatures. Attackers can change the payload but can't recalculate the signature.

### Token refresh pattern (handle expiry gracefully)

```javascript
// Problem: Access token expires after 1 hour
// But we don't want to force logout after 1 hour

// Solution: Refresh tokens
// 1. Access token (1 hour expiry) - short-lived, used for requests
// 2. Refresh token (30 days expiry) - long-lived, used to get new access token

// When access token expires:
// Client calls POST /api/refresh
// Server checks: is refresh token (from httpOnly cookie) still valid?
//   ├─ YES → Create new access token → Client continues
//   └─ NO  → Force logout (both tokens expired)

// Benefit: If access token is leaked, it's only valid 1 hour
// Refresh token is hidden in httpOnly cookie, harder to steal
```

### CSRF protection with tokens in cookies

```javascript
// Vulnerability: CSRF attack
// 1. User logs into yourapp.com (token in httpOnly cookie)
// 2. Attacker site (attacker.com) makes request to yourapp.com
// 3. Browser automatically sends user's token cookie
// 4. User's bank account is drained!

// Prevention: CSRF tokens
// 1. Server sends CSRF token (different from auth token)
// 2. Client must include CSRF token in POST body/header
// 3. Attacker site doesn't have the CSRF token
// 4. Request is blocked ✅

// In Next.js with Server Actions:
// CSRF protection is automatic (checks Origin/Referer headers)
// If using cookies + POST/PUT/DELETE, add CSRF token to form

// sameSite cookie attribute also helps:
response.cookies.set('token', jwt, {
  sameSite: 'strict', // Not sent cross-site (CSRF protection)
});
```

### Timing attacks & password verification

```javascript
// ❌ Vulnerable to timing attack
function verifyPassword(inputPassword, hashedPassword) {
  if (inputPassword === hashedPassword) {
    return true; // Returns fast if correct password
  }
  return false;  // Returns slow if wrong password
  // Attacker measures response time to guess password!
}

// ✅ Safe - constant time comparison
import crypto from 'crypto';

function verifyPassword(inputPassword, hashedPassword) {
  return crypto.timingSafeEqual(
    Buffer.from(inputPassword),
    Buffer.from(hashedPassword)
  );
  // Takes same time regardless of match (no timing leak)
}
```

### Common security pitfalls

| Pitfall | Problem | Fix |
|---------|---------|-----|
| Storing passwords in plaintext | Anyone with DB access gets passwords | Hash passwords with bcrypt/argon2 |
| Storing sensitive data in JWT payload | Anyone can decode and read it | Only store userId/email, fetch details from DB |
| No token expiry | Leaked token valid forever | Set `exp` claim, use refresh tokens |
| Storing JWT in localStorage | XSS attack steals token from JS | Use httpOnly cookies (JS can't access) |
| Not verifying JWT signature | Attacker forges tokens | Always call `jwt.verify()`, not just `jwt.decode()` |
| Checking token only in middleware | Detailed logic unsecured | Verify again in page/server action |
| Trusting decoded token without verification | Signature could be fake | Always `jwt.verify()` with SECRET_KEY |
| Sending password in URL/query params | Logged in browser history | Always POST, use HTTPS |
| Reusing SECRET_KEY across environments | Dev key leaked → prod compromised | Unique SECRET_KEY per environment |

### Interview angle

> **Q: How do you handle token expiry in a real app?**
>
> **A:** Use short-lived access tokens (15 min–1 hour) and long-lived refresh tokens (7–30 days). Both stored in httpOnly cookies. When access token expires, the client calls `/api/refresh` with the refresh token. If valid, server issues a new access token. If refresh token also expired, force logout. This limits damage if an access token is leaked.

> **Q: Why verify JWT signature on every request?**
>
> **A:** Without verification, attackers can forge tokens. The signature proves the token came from the server and hasn't been tampered with. `jwt.verify()` checks the signature using the SECRET_KEY. Never just decode—always verify.

> **Q: What's the difference between sessions and JWT?**
>
> **A:** Sessions store user data on the server (DB) and send a session ID to the client. Every request requires a DB lookup. JWT stores user data in the token itself (stateless). Every request just verifies the signature—no DB lookup needed. JWT scales better for microservices, but sessions are simpler and can revoke instantly.

> **Q: How do you secure passwords?**
>
> **A:** Never store plaintext passwords. Hash them with bcrypt or argon2 before storing in DB. When verifying, hash the input and compare using `timingSafeEqual()` (constant-time comparison) to prevent timing attacks.

---

## Workflow diagram

```
User visits /login
  ↓
Enters email + password
  ↓
POST /api/login
  ↓
Server: Hash input password, compare with DB hash
  ├─ Mismatch → Return error "Invalid credentials"
  └─ Match → Create JWT token with userId + role
              Set httpOnly cookie with token
              Return success
  ↓
Client receives token (auto-stored in cookie by browser)
  ↓
User clicks "Go to Dashboard"
  ↓
GET /dashboard
  Middleware checks: token exists? → YES → pass through
  ↓
Page loads, calls API
  ↓
GET /api/user
  Server: jwt.verify(token) → Extract userId
           Query DB for user data
           Return user data ✅
  ↓
Page renders with user data
  ↓
User clicks "Logout"
  ↓
POST /api/logout
  Server: Clear token cookie (max-age=0)
  ↓
Redirect to /login
```
