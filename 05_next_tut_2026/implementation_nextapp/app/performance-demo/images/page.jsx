import Image from "next/image";
import Link from "next/link";

export default function ImagesPage() {
  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h1>🖼️ Image Optimization</h1>

      <div style={{ backgroundColor: "#dfd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
        <h2>✅ Next.js Image Component Optimization</h2>
        <p>All images below use Next.js {"<Image>"} component with automatic optimization.</p>
      </div>

      <h2>How Images are Optimized</h2>
      <ol>
        <li>
          <strong>Lazy Loading:</strong> Images below the fold are not downloaded until scrolled into view
        </li>
        <li>
          <strong>Responsive:</strong> Different image sizes for mobile/tablet/desktop
        </li>
        <li>
          <strong>Format Conversion:</strong> Modern browsers get WebP (40KB), older browsers get JPEG (100KB)
        </li>
        <li>
          <strong>Automatic Resizing:</strong> Server resizes images to fit container
        </li>
        <li>
          <strong>CDN Caching:</strong> Images cached on CDN globally for fast access
        </li>
      </ol>

      <h2>Demo Images (Lazy Loaded)</h2>
      <p style={{ color: "#666", marginBottom: "20px" }}>
        Scroll down to load more images. Images below the fold won't download until visible.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "40px" }}>
        <div>
          <h3>Image 1 (Above fold - loads immediately)</h3>
          <Image
            src="https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400&h=300&fit=crop"
            width={400}
            height={300}
            alt="Mountain landscape"
            priority={true}
            quality={75}
          />
          <p style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>
            priority=true (loads immediately, visible above fold)
          </p>
        </div>

        <div>
          <h3>Image 2 (Lazy loaded - downloads on demand)</h3>
          <Image
            src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop"
            width={400}
            height={300}
            alt="Ocean waves"
            priority={false}
            quality={75}
          />
          <p style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>
            priority=false (lazy loads, downloads when needed)
          </p>
        </div>
      </div>

      {/* Below-the-fold content to demonstrate lazy loading */}
      <div style={{ marginBottom: "40px", padding: "20px", backgroundColor: "#f5f5f5", borderRadius: "5px" }}>
        <h3>Scroll down to see more images...</h3>
        <p>These images below are lazy-loaded. They won't download until you scroll to them.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "40px" }}>
        <div>
          <h3>Image 3 (Below fold - lazy loaded)</h3>
          <Image
            src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=300&fit=crop"
            width={400}
            height={300}
            alt="Beach sunset"
            quality={75}
          />
          <p style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>
            Lazy loaded on scroll
          </p>
        </div>

        <div>
          <h3>Image 4 (Below fold - lazy loaded)</h3>
          <Image
            src="https://images.unsplash.com/photo-1469022563149-aa64dbd37dae?w=400&h=300&fit=crop"
            width={400}
            height={300}
            alt="Forest trees"
            quality={75}
          />
          <p style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>
            Lazy loaded on scroll
          </p>
        </div>
      </div>

      <h2>Benefits of Next.js Image Component</h2>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
            <th style={{ textAlign: "left", padding: "10px" }}>Aspect</th>
            <th style={{ textAlign: "left", padding: "10px" }}>{"<img>"} tag</th>
            <th style={{ textAlign: "left", padding: "10px" }}>{"<Image>"} component</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>File size</td>
            <td style={{ padding: "10px" }}>100KB (original JPEG)</td>
            <td style={{ padding: "10px" }}>40KB (optimized WebP) ✅</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>Lazy loading</td>
            <td style={{ padding: "10px" }}>Manual (lazyload attr)</td>
            <td style={{ padding: "10px" }}>Automatic ✅</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>Format conversion</td>
            <td style={{ padding: "10px" }}>Manual (multiple images)</td>
            <td style={{ padding: "10px" }}>Automatic ✅</td>
          </tr>
          <tr style={{ borderBottom: "1px solid #ddd" }}>
            <td style={{ padding: "10px" }}>Responsive sizing</td>
            <td style={{ padding: "10px" }}>Manual (srcset)</td>
            <td style={{ padding: "10px" }}>Automatic ✅</td>
          </tr>
          <tr>
            <td style={{ padding: "10px" }}>Load time</td>
            <td style={{ padding: "10px" }}>2 seconds</td>
            <td style={{ padding: "10px" }}>400ms ✅</td>
          </tr>
        </tbody>
      </table>

      <h2>Code Example</h2>
      <pre
        style={{
          backgroundColor: "#f5f5f5",
          padding: "15px",
          borderRadius: "5px",
          overflow: "auto",
          marginTop: "15px",
        }}
      >
{`import Image from 'next/image';

export default function ImageDemo() {
  return (
    <div>
      {/* Above fold - load immediately */}
      <Image
        src="/photo.jpg"
        width={400}
        height={300}
        alt="photo"
        priority={true}  // Load now
        quality={75}      // 75% quality = good balance
      />

      {/* Below fold - lazy load on scroll */}
      <Image
        src="/photo2.jpg"
        width={400}
        height={300}
        alt="photo2"
        priority={false}  // Lazy load (default)
      />
    </div>
  );
}

// What Next.js does automatically:
// 1. Resizes to 400px width
// 2. Converts to WebP (modern browsers)
// 3. Falls back to JPEG (old browsers)
// 4. Lazy loads (not visible yet)
// 5. Caches on CDN
// Result: 50-80% smaller images, instant load ✅`}
      </pre>

      <h2>Key Rules</h2>
      <ul>
        <li>
          <strong>Always set width and height:</strong> Prevents layout shift (CLS)
        </li>
        <li>
          <strong>Use priority=true only for above-fold images:</strong> Loading all images with priority defeats lazy loading
        </li>
        <li>
          <strong>Set quality=75 (default):</strong> Good balance between quality and file size
        </li>
        <li>
          <strong>Use responsive sizes:</strong> Send 400px for mobile, 800px for desktop
        </li>
        <li>
          <strong>Always provide alt text:</strong> For accessibility
        </li>
      </ul>

      <p style={{ marginTop: "30px" }}>
        <Link href="/performance-demo">← Back to Performance Demo</Link>
      </p>
    </div>
  );
}
