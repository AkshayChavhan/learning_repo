# Performance

Performance = how fast your app loads and responds. Users abandon slow apps (3+ second wait = 50% leave). Fast apps rank higher in Google search, convert better, and retain users.

## 🟢 Beginner — What it is & why it matters

**Mental model:** Performance is about speed. Users expect pages in < 2.5 seconds. Every 100ms delay costs engagement.

### The three Core Web Vitals (what Google measures)

Google's official performance metrics: 

| Metric                                 | Measures                            | Good    | Bad     | Why it matters                      |
| -------------------------------------- | ----------------------------------- | ------- | ------- | ----------------------------------- |
| **LCP (**Largest Contentful Paint**)** | When main content appears           | < 2.5s  | > 4s    | Users see the content they came for |
| **FID (**First Input Delay**)**        | Delay until page responds to clicks | < 100ms | > 300ms | Page feels responsive               |
| **CLS (**Cumulative Layout Shift **)** | How much the page jumps around      | < 0.1   | > 0.25  | No accidental mis-clicks            |

### LCP — Largest Contentful Paint (when does the page look "done"?)

```
Timeline of a news article page:

0s ——► User clicks link
  ↓
0.5s ——► HTML arrives, CSS loads
  ↓
1.2s ——► Main article image appears (this is LARGEST content)
  ↓
1.2s = LCP ✅
  (User can start reading)
  ↓
3s ——► Ads, comments, sidebar loaded
  (But LCP already measured at 1.2s)
```

**What counts as "main content"?**

- Largest image
- Largest text block (headline)
- Video
- Background image

**Why < 2.5s?** Users abandon sites that take > 4s.

### FID — First Input Delay (does the page respond?)

```
Timeline of user clicking "Subscribe" button:

0s ——► User clicks button
  ↓
0 to 0.05s ——► Browser event queue (waiting to respond)
  ↓
0.05s ——► JavaScript runs (button handler executes)
  ↓
0.05s = FID ✅ (felt instant)
  ↓
0.5s ——► Button state updates on screen
```

**Problem if FID is high:**

- Click button at 0s
- JavaScript takes 500ms to parse/execute
- Button doesn't respond until 0.5s
- Users think page is frozen ❌

### CLS — Cumulative Layout Shift (does the page jump?)

```
Visual example:

❌ BAD (CLS = 0.5)
You're reading:
"The quick brown fox jumps over..."
*AD LOADS AND SHIFTS PAGE DOWN 50PX*
"jumps over the lazy dog"
You lost your place and clicked wrong button!

✅ GOOD (CLS = 0.05)
"The quick brown fox jumps over..."
*Space reserved for ad (height set before load)*
Ad smoothly appears in reserved space
"jumps over the lazy dog"
Perfect reading experience!
```

**Common culprits:**

- Images without `width`/`height` (causes reflow when loaded)
- Ads appearing
- Fonts changing size mid-render
- Modals/notifications appearing

---

## 🟡 Intermediate — Common patterns & optimization strategies

### Image optimization deep dive

**Next.js** `<Image>` **component automatically:**

```javascript
import Image from 'next/image';

<Image
  src="/photo.jpg"
  width={800}
  height={600}
  alt="photo"
  priority={false}      // Set true only for above-fold images
  quality={75}          // 1-100, default 75 (good balance)
  sizes="(max-width: 768px) 100vw, 800px"
/>

// What Next.js does:
// 1. Lazy load (don't download until visible)
// 2. Responsive (send 400px for mobile, 800px for desktop)
// 3. Format conversion (send WebP to modern browsers, JPEG fallback)
// 4. Automatic resize (server-side, not client)
// 5. CDN caching (cached globally on CDN at first, then serve everyone super fast through CDN)

// Result: 50-80% smaller images, instant load
```

**Image formats comparison:**

```
Original JPEG: 2MB
├─ JPEG: 100KB (100%)
├─ PNG: 150KB (150%, lossless)
├─ WebP: 40KB (40%, modern browsers)
└─ AVIF: 25KB (25%, newest browsers)
```

**Key rule:** Always use `<Image>` from Next.js, never plain `<img>`.

### Code splitting — Don't ship unused code

**Problem: Single bundle**

```javascript
// main.js = 2MB
// Contains: dashboard + analytics + charts + admin + settings
// User only needs dashboard
// But downloads all 2MB ❌
```

**Solution: Automatic code splitting**

```javascript
// Next.js automatically splits by route

// User visits /dashboard
// Downloads: dashboard.js (100KB)

// User clicks to /analytics
// Downloads: analytics.js (300KB) on demand
// Doesn't download admin/settings unless visited

// Result: First page 10x smaller
```

### Dynamic imports for lazy loading

```javascript
// ❌ Loads immediately
import HeavyChart from '@/components/HeavyChart';
export default function Dashboard() {
  return <HeavyChart />; // 300KB loaded right now
}

// ✅ Loads on demand
import dynamic from 'next/dynamic';

const HeavyChart = dynamic(() => import('@/components/HeavyChart'), {
  loading: () => <div>Loading chart...</div>,
  ssr: false, // Optional: don't render on server
});

export default function Dashboard() {
  return <HeavyChart />; // Loaded when component renders
}

// Result: 300KB of chart code doesn't load until needed
```

### Lazy load below-the-fold content

```javascript
// ❌ Load everything immediately
export default function Home() {
  return (
    <>
      <Hero /> {/* Above fold, visible immediately */}
      <div style={{ marginTop: '5000px' }}>
        <Testimonials /> {/* Below fold, not visible yet */}
      </div>
    </>
  );
  // Loads both: hero + testimonials from start
}

// ✅ Lazy load below-the-fold
'use client';
import dynamic from 'next/dynamic';

const Testimonials = dynamic(
  () => import('@/components/Testimonials'),
  { ssr: false }
);

export default function Home() {
  return (
    <>
      <Hero /> {/* Load now */}
      <div style={{ marginTop: '5000px' }}>
        <Testimonials /> {/* Load only when user scrolls here */}
      </div>
    </>
  );
  // Initial page 50% smaller
}
```

### ISR — Incremental Static Regeneration (cache + fresh)

```javascript
// ❌ Dynamic (slow - regenerates every request)
export default async function PostPage({ params }) {
  const post = await db.query(...);
  // Server regenerates HTML for EVERY user
  // Takes 2 seconds per request ❌
  return <div>{post.title}</div>;
}

// ✅ ISR (fast + fresh - cache with periodic refresh)
export const revalidate = 3600; // Revalidate every 1 hour

export default async function PostPage({ params }) {
  const post = await db.query(...);
  // Page is cached for 1 hour
  // 99% of users get instant cached version ✅
  // After 1 hour, Next.js revalidates in background
  // New version is cached for next hour
  return <div>{post.title}</div>;
}

// Result: 100x faster than dynamic, but always fresh
```

### Performance monitoring

```javascript
'use client';
import { getCLS, getFID, getLCP } from 'web-vitals';

export function reportWebVitals() {
  getLCP((metric) => console.log('LCP:', metric.value));
  getFID((metric) => console.log('FID:', metric.value));
  getCLS((metric) => console.log('CLS:', metric.value));
}

// Output in browser console:
// LCP: 1500 ✅ (< 2500ms)
// FID: 50 ✅ (< 100ms)
// CLS: 0.05 ✅ (< 0.1)
```

---

## 🔴 Expert — Under the hood & gotchas

### Critical Rendering Path (why JS size matters)

```
Timeline:

HTML download: 50KB ——► 100ms
CSS download: 20KB ——► 50ms
JavaScript download: 500KB ——► 2000ms ⚠️
JS parse: ——► 100ms
JS execute: ——► 100ms
Page render: ——► 50ms
────────────────────────────
Total: 2.3 seconds before page visible ❌

Optimization:
Split JS into chunks (critical + deferred)
Load critical first, lazy load rest
```

**JavaScript parsing time rule:**

- 1MB JS = ~100ms parse time
- 5MB JS = ~500ms parse time
- 10MB JS = ~1000ms parse time

Users see blank page for all that time ❌

### Layout shift causes

```javascript
// ❌ Causes layout shift (CLS increases)
<img src="/photo.jpg" /> 
// No width/height, browser doesn't reserve space
// When image loads, page reflows ❌

// ✅ No layout shift (CLS stays low)
<Image src="/photo.jpg" width={800} height={600} />
// Space reserved immediately, smooth load ✅

// ❌ Causes layout shift
<div style={{ top: '50px' }}>Item</div>
// top/left trigger layout recalculation

// ✅ No layout shift
<div style={{ transform: 'translateY(50px)' }}>Item</div>
// transform doesn't trigger recalculation
```

### SSG vs SSR vs ISR comparison

| Approach | Render time | Build time | Freshness | Use case |
|----------|-------------|-----------|-----------|----------|
| **SSG** | Instant (cached) | 5m (build) | Stale until rebuild | Blog posts, landing pages |
| **SSR** | 2s per request | None | Always fresh | Real-time data, personalized |
| **ISR** | Instant (cached) + revalidate | 5m (build) | Fresh every hour | Products, news articles |
| **Dynamic** | 2s per request | None | Always fresh | User-specific pages |

**Strategy:** Use SSG when possible (fastest), ISR for semi-static (fast + fresh), SSR/Dynamic only when necessary.

### Common performance pitfalls

| Pitfall | Problem | Fix |
|---------|---------|-----|
| Lazy loading above-fold images | Page looks broken for 500ms | Set `priority={true}` on `<Image>` |
| Plain `<img>` tags | Images 10x larger | Always use `<Image>` |
| Huge JS bundles | Page blank for seconds | Use dynamic imports + code splitting |
| No CDN | Users in Australia wait 500ms | Deploy on Vercel/CDN (edge servers) |
| Client-side rendering | Blank page while JS loads | Use SSR/SSG (server renders HTML) |
| Unnecessary re-renders | React re-renders whole tree | Use `useMemo`, `React.memo`, `useCallback` |
| Blocking fonts | Text invisible until font loads | Use `font-display: swap` |
| Unoptimized bundles | Shipping polyfills to modern browsers | Use differential loading |

### Web Workers for heavy computation

```javascript
// ❌ Blocks main thread (page freezes)
export default function App() {
  const handleClick = () => {
    // Heavy computation on main thread
    const result = fibonacci(50); // Takes 1 second
    // Page is frozen for 1 second ❌
  };
  return <button onClick={handleClick}>Calculate</button>;
}

// ✅ Use Web Worker (doesn't block main thread)
// worker.js
self.onmessage = (e) => {
  const result = fibonacci(50);
  self.postMessage(result);
};

// component.js
export default function App() {
  const handleClick = () => {
    const worker = new Worker('/worker.js');
    worker.onmessage = (e) => {
      console.log('Result:', e.data);
      // Page stays responsive ✅
    };
    worker.postMessage(50);
  };
  return <button onClick={handleClick}>Calculate</button>;
}
```

### Interview angle

> **Q: Why is code splitting important?**
>
> **A:** Users don't need all code on the initial page load. Code splitting breaks the bundle into smaller chunks by route. User only downloads JS for the current page. When they navigate, Next.js loads only the new chunk. Result: 70-80% smaller initial JS, page loads 5-10x faster.

> **Q: How do you balance freshness and performance with ISR?**
>
> **A:** ISR caches the page (served instantly from CDN), so 99% of users get super-fast cached pages. But behind the scenes, Next.js revalidates periodically (e.g., every hour). After revalidate time, Next.js regenerates the page and caches the new version. This gives both performance (cached) and freshness (periodic updates).

> **Q: What causes layout shifts and how do you prevent them?**
>
> **A:** Layout shifts happen when page elements change size/position after render. Common causes: images loading without dimensions, fonts changing size, ads appearing. Prevention: always specify `width`/`height` on images, use Next.js `<Image>`, reserve space for dynamic content, use `transform` instead of `top`/`left`.

---

## Performance optimization checklist

```
Images:
☐ Use <Image> from next/image
☐ Set width/height
☐ Set quality={75}
☐ Set priority={true} for above-fold images
☐ Use sizes for responsive images

Code splitting:
☐ Let Next.js handle automatic splitting
☐ Use dynamic import for heavy components
☐ Lazy load below-fold content

Rendering:
☐ Use SSG when possible (fastest)
☐ Use ISR for semi-static content
☐ Use SSR only when necessary
☐ Avoid client-side rendering for initial HTML

Monitoring:
☐ Check LCP (target < 2.5s)
☐ Check FID (target < 100ms)
☐ Check CLS (target < 0.1)
☐ Use web-vitals library to measure
```
