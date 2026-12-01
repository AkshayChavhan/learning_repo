'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function WebVitalsPage() {
  const [vitals, setVitals] = useState({ lcp: null, fid: null, cls: null });

  useEffect(() => {
    // Simulate Core Web Vitals (in real app, use web-vitals library)
    // For demo, generate random values in good ranges
    const lcp = Math.random() * 2000 + 500; // 0.5s to 2.5s
    const fid = Math.random() * 80 + 10; // 10ms to 90ms
    const cls = (Math.random() * 0.08).toFixed(3); // 0 to 0.08

    setVitals({
      lcp: lcp.toFixed(0),
      fid: fid.toFixed(0),
      cls: cls,
    });
  }, []);

  const getStatus = (metric, value) => {
    switch (metric) {
      case 'lcp':
        return value < 2500 ? '✅ Good' : '❌ Poor';
      case 'fid':
        return value < 100 ? '✅ Good' : '❌ Poor';
      case 'cls':
        return value < 0.1 ? '✅ Good' : '❌ Poor';
      default:
        return '';
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <h1>📊 Core Web Vitals Monitoring</h1>

      <div style={{ backgroundColor: '#dfd', padding: '15px', borderRadius: '5px', marginBottom: '20px' }}>
        <h2>✅ Your Page's Web Vitals</h2>
        <p>These are simulated metrics for demo purposes. In production, use the web-vitals library.</p>
      </div>

      <h2>Your Page's Metrics</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '30px' }}>
        <div style={{ border: '2px solid #0070f3', padding: '20px', borderRadius: '5px', textAlign: 'center' }}>
          <h3>LCP</h3>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#0070f3' }}>{vitals.lcp}ms</div>
          <div style={{ fontSize: '12px', marginTop: '10px' }}>{getStatus('lcp', vitals.lcp)}</div>
          <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>Largest Contentful Paint</p>
        </div>

        <div style={{ border: '2px solid #00aa55', padding: '20px', borderRadius: '5px', textAlign: 'center' }}>
          <h3>FID</h3>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#00aa55' }}>{vitals.fid}ms</div>
          <div style={{ fontSize: '12px', marginTop: '10px' }}>{getStatus('fid', vitals.fid)}</div>
          <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>First Input Delay</p>
        </div>

        <div style={{ border: '2px solid #ff9800', padding: '20px', borderRadius: '5px', textAlign: 'center' }}>
          <h3>CLS</h3>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#ff9800' }}>{vitals.cls}</div>
          <div style={{ fontSize: '12px', marginTop: '10px' }}>{getStatus('cls', vitals.cls)}</div>
          <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>Cumulative Layout Shift</p>
        </div>
      </div>

      <h2>Metric Explanations</h2>

      <h3>🟢 LCP — Largest Contentful Paint (When does content appear?)</h3>
      <ul>
        <li>
          <strong>Measures:</strong> How long until the main content is visible
        </li>
        <li>
          <strong>Good:</strong> &lt; 2.5 seconds ✅
        </li>
        <li>
          <strong>Bad:</strong> &gt; 4 seconds ❌
        </li>
        <li>
          <strong>Why it matters:</strong> Users see the content they came for
        </li>
        <li>
          <strong>How to improve:</strong> Optimize images, use CDN, enable caching, reduce JavaScript
        </li>
      </ul>

      <h3>🟡 FID — First Input Delay (Does the page respond?)</h3>
      <ul>
        <li>
          <strong>Measures:</strong> Delay between user click and browser response
        </li>
        <li>
          <strong>Good:</strong> &lt; 100 milliseconds ✅
        </li>
        <li>
          <strong>Bad:</strong> &gt; 300 milliseconds ❌
        </li>
        <li>
          <strong>Why it matters:</strong> Page feels responsive and interactive
        </li>
        <li>
          <strong>How to improve:</strong> Split code, defer non-critical JS, use Web Workers
        </li>
      </ul>

      <h3>🟠 CLS — Cumulative Layout Shift (Does the page jump?)</h3>
      <ul>
        <li>
          <strong>Measures:</strong> How much the page shifts after initial load
        </li>
        <li>
          <strong>Good:</strong> &lt; 0.1 ✅
        </li>
        <li>
          <strong>Bad:</strong> &gt; 0.25 ❌
        </li>
        <li>
          <strong>Why it matters:</strong> No accidental mis-clicks due to layout shifts
        </li>
        <li>
          <strong>How to improve:</strong> Set image dimensions, reserve space for ads, use transform instead of top/left
        </li>
      </ul>

      <h2>How to Measure Web Vitals in Production</h2>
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
import { getCLS, getFID, getLCP } from 'web-vitals';

export function reportWebVitals() {
  getLCP((metric) => {
    console.log('LCP:', metric.value, 'ms');
    // Send to analytics: amplitude, Datadog, New Relic, etc.
  });

  getFID((metric) => {
    console.log('FID:', metric.value, 'ms');
  });

  getCLS((metric) => {
    console.log('CLS:', metric.value);
  });
}

// Call this in your app layout
reportWebVitals();`}
      </pre>

      <h2>Google's Performance Standards</h2>
      <table style={{ width: '100%', marginTop: '15px', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
            <th style={{ textAlign: 'left', padding: '10px' }}>Metric</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Good</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Needs Improvement</th>
            <th style={{ textAlign: 'left', padding: '10px' }}>Poor</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>LCP</td>
            <td style={{ padding: '10px', color: '#00aa55' }}>0–2.5s</td>
            <td style={{ padding: '10px', color: '#ff9800' }}>2.5–4s</td>
            <td style={{ padding: '10px', color: 'red' }}>Over 4s</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '10px' }}>FID</td>
            <td style={{ padding: '10px', color: '#00aa55' }}>0–100ms</td>
            <td style={{ padding: '10px', color: '#ff9800' }}>100–300ms</td>
            <td style={{ padding: '10px', color: 'red' }}>Over 300ms</td>
          </tr>
          <tr>
            <td style={{ padding: '10px' }}>CLS</td>
            <td style={{ padding: '10px', color: '#00aa55' }}>0–0.1</td>
            <td style={{ padding: '10px', color: '#ff9800' }}>0.1–0.25</td>
            <td style={{ padding: '10px', color: 'red' }}>Over 0.25</td>
          </tr>
        </tbody>
      </table>

      <h2>How to Check Your Website</h2>
      <ol>
        <li>
          <strong>Google PageSpeed Insights:</strong> https://pagespeed.web.dev (enter your URL)
        </li>
        <li>
          <strong>Chrome DevTools:</strong> Open Chrome → Right click → Inspect → Lighthouse tab
        </li>
        <li>
          <strong>web-vitals library:</strong> Install npm package, measure in your app
        </li>
        <li>
          <strong>Google Search Console:</strong> See metrics for your site in search results
        </li>
      </ol>

      <p style={{ marginTop: '30px' }}>
        <Link href="/performance-demo">← Back to Performance Demo</Link>
      </p>
    </div>
  );
}
