'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

// Dynamic import with loading state
const HeavyChart = dynamic(() => import('@/components/HeavyChart'), {
  loading: () => <div style={{ padding: '20px', backgroundColor: '#f0f0f0', borderRadius: '5px' }}>⏳ Loading chart...</div>,
  ssr: false,
});

export default function CodeSplittingPage() {
  const [showChart, setShowChart] = useState(false);

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <h1>📦 Code Splitting & Lazy Loading</h1>

      <div style={{ backgroundColor: '#dfd', padding: '15px', borderRadius: '5px', marginBottom: '20px' }}>
        <h2>✅ Dynamic Imports & Lazy Loading</h2>
        <p>Heavy components are loaded on demand, not in the initial bundle.</p>
      </div>

      <h2>How Code Splitting Works</h2>
      <ol>
        <li>
          <strong>Initial page load:</strong> Only essential code (100KB)
        </li>
        <li>
          <strong>User interaction:</strong> When user needs heavy component, download it on demand (300KB)
        </li>
        <li>
          <strong>Result:</strong> Initial page 70-80% smaller ⚡
        </li>
      </ol>

      <h2>Demo: Load Heavy Chart on Demand</h2>
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '5px' }}>
        <h3>Chart Status</h3>
        <p>
          <strong>Chart not loaded yet.</strong> Click the button below to load the chart component on demand.
        </p>
        <button
          onClick={() => setShowChart(true)}
          style={{
            padding: '10px 20px',
            backgroundColor: '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '16px',
          }}
        >
          📊 Load Chart
        </button>
      </div>

      {showChart && (
        <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '5px' }}>
          <h3>Heavy Chart Component (Loaded on Demand)</h3>
          <HeavyChart />
        </div>
      )}

      <h2>What Happened</h2>
      <ol>
        <li>When you loaded this page, chart code was NOT downloaded</li>
        <li>When you clicked "Load Chart", browser downloaded the chart component (300KB)</li>
        <li>Chart rendered on your screen</li>
        <li>
          <strong>Result:</strong> Initial page 70% smaller because chart code wasn't included
        </li>
      </ol>

      <h2>Code Example: Dynamic Import</h2>
      <pre
        style={{
          backgroundColor: '#f5f5f5',
          padding: '15px',
          borderRadius: '5px',
          overflow: 'auto',
          marginTop: '15px',
        }}
      >
{`'use client';
import dynamic from 'next/dynamic';

// ❌ WITHOUT dynamic import (bundled immediately)
// import HeavyChart from '@/components/HeavyChart';
// Initial bundle size: 500KB (includes chart code) ❌

// ✅ WITH dynamic import (lazy loaded on demand)
const HeavyChart = dynamic(
  () => import('@/components/HeavyChart'),
  {
    loading: () => <div>Loading chart...</div>,
    ssr: false, // Don't render on server
  }
);

export default function Dashboard() {
  const [showChart, setShowChart] = useState(false);

  return (
    <div>
      <button onClick={() => setShowChart(true)}>
        Show Chart
      </button>
      {showChart && <HeavyChart />}
      {/* Chart code downloaded only when button clicked */}
    </div>
  );
}

// Initial bundle size: 150KB (without chart) ✅
// User downloads chart code only when needed`}
      </pre>

      <h2>Dynamic Import Options</h2>
      <table style={{ width: '100%', marginTop: '15px', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
            <th style={{ textAlign: 'left', padding: '10px' }}>Option</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Purpose</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Example</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <code>loading</code>
            </td>
            <td style={{ padding: '10px' }}>Show while component loads</td>
            <td style={{ padding: '10px' }}>
              <code>loading: () =&gt; &lt;div&gt;Loading...&lt;/div&gt;</code>
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>
              <code>ssr</code>
            </td>
            <td style={{ padding: '10px' }}>Render on server or client only</td>
            <td style={{ padding: '10px' }}>
              <code>ssr: false</code> (browser only)
            </td>
          </tr>
          <tr>
            <td style={{ padding: '10px' }}>
              <code>suspense</code>
            </td>
            <td style={{ padding: '10px' }}>Use React Suspense</td>
            <td style={{ padding: '10px' }}>
              <code>suspense: true</code>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>When to Use Code Splitting</h2>
      <ul>
        <li>
          <strong>Heavy charts:</strong> (charting libraries like Chart.js, Recharts)
        </li>
        <li>
          <strong>Video players:</strong> (video.js, HLS.js)
        </li>
        <li>
          <strong>Maps:</strong> (Google Maps, Mapbox)
        </li>
        <li>
          <strong>Editors:</strong> (Monaco Editor, TipTap)
        </li>
        <li>
          <strong>Below-the-fold content:</strong> (lazy load when user scrolls)
        </li>
      </ul>

      <h2>Performance Impact</h2>
      <table style={{ width: '100%', marginTop: '15px', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
            <th style={{ textAlign: 'left', padding: '10px' }}>Scenario</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Initial Load</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Speed</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>All code bundled (no splitting)</td>
            <td style={{ padding: '10px' }}>500KB</td>
            <td style={{ padding: '10px' }}>3 seconds ❌</td>
          </tr>
          <tr>
            <td style={{ padding: '10px' }}>With code splitting</td>
            <td style={{ padding: '10px' }}>150KB</td>
            <td style={{ padding: '10px' }}>1 second ✅</td>
          </tr>
        </tbody>
      </table>
      <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
        Result: Page loads 3x faster with code splitting!
      </p>

      <p style={{ marginTop: '30px' }}>
        <Link href="/performance-demo">← Back to Performance Demo</Link>
      </p>
    </div>
  );
}
