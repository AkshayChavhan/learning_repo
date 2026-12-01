'use client';

import { useState, useEffect } from 'react';

export default function HeavyChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    // Simulate heavy computation
    const chartData = Array.from({ length: 12 }, (_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
      value: Math.random() * 100,
    }));
    setData(chartData);
  }, []);

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          height: '200px',
          gap: '5px',
          padding: '20px',
          backgroundColor: '#f9f9f9',
          borderRadius: '5px',
        }}
      >
        {data.map((item) => (
          <div
            key={item.month}
            style={{
              flex: 1,
              height: `${item.value * 2}px`,
              backgroundColor: '#0070f3',
              borderRadius: '3px 3px 0 0',
              position: 'relative',
            }}
            title={`${item.month}: ${item.value.toFixed(0)}`}
          >
            <div
              style={{
                position: 'absolute',
                bottom: '-20px',
                left: '0',
                right: '0',
                textAlign: 'center',
                fontSize: '12px',
              }}
            >
              {item.month}
            </div>
          </div>
        ))}
      </div>
      <p style={{ textAlign: 'center', marginTop: '40px', color: '#666' }}>
        This chart was loaded dynamically (not in initial bundle)
      </p>
    </div>
  );
}
