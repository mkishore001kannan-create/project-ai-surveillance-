import { useState, useMemo } from 'react';

const ActivitySparkline = ({ incidents = [] }) => {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Group incidents into the last 12 hours (hourly buckets)
  const hourlyData = useMemo(() => {
    const buckets = [];
    const now = Date.now();
    for (let i = 11; i >= 0; i--) {
      const bucketTime = new Date(now - i * 3600 * 1000);
      const label = bucketTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      buckets.push({
        label,
        timestamp: bucketTime.getTime(),
        count: 0,
        types: {},
      });
    }

    incidents.forEach((inc) => {
      const incTime = new Date(inc.timestamp).getTime();
      const diffHours = Math.floor((now - incTime) / (3600 * 1000));
      if (diffHours >= 0 && diffHours < 12) {
        const bucketIndex = 11 - diffHours;
        if (buckets[bucketIndex]) {
          buckets[bucketIndex].count += 1;
          const t = inc.type || 'generic';
          buckets[bucketIndex].types[t] = (buckets[bucketIndex].types[t] || 0) + 1;
        }
      }
    });

    return buckets;
  }, [incidents]);

  const maxCount = Math.max(...hourlyData.map((d) => d.count), 4);
  const width = 640;
  const height = 140;
  const padding = 20;

  const points = hourlyData.map((d, index) => {
    const x = padding + (index / (hourlyData.length - 1)) * (width - padding * 2);
    const y = height - padding - (d.count / maxCount) * (height - padding * 2);
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, point, i) => {
    return i === 0 ? `M ${point.x} ${point.y}` : `${acc} L ${point.x} ${point.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div className="activity-sparkline-card">
      <div className="sparkline-header">
        <div>
          <span className="sparkline-kicker">REAL-TIME THREAT TELEMETRY</span>
          <h4 className="sparkline-title">12-Hour Incident Density Flow</h4>
        </div>
        <div className="sparkline-legend">
          <span className="legend-indicator" />
          <span>Live Detection Frequency</span>
        </div>
      </div>

      <div className="sparkline-svg-wrapper">
        <svg viewBox={`0 0 ${width} ${height}`} className="sparkline-svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="sparklineGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#0891b2" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
            </linearGradient>
            <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid lines */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
          <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(148,163,184,0.15)" />

          {/* Area under curve */}
          <path d={areaD} fill="url(#sparklineGrad)" />

          {/* Stroke path */}
          <path d={pathD} fill="none" stroke="#22d3ee" strokeWidth="2.5" filter="url(#neonGlow)" />

          {/* Interactive points */}
          {points.map((p, idx) => (
            <g key={idx}>
              <circle
                cx={p.x}
                cy={p.y}
                r={hoveredPoint === idx ? 6 : p.count > 0 ? 4 : 2.5}
                fill={p.count > 0 ? '#10b981' : '#06b6d4'}
                stroke="#0c1220"
                strokeWidth="2"
                className="sparkline-point"
                onMouseEnter={() => setHoveredPoint(idx)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            </g>
          ))}
        </svg>

        {hoveredPoint !== null && (
          <div
            className="sparkline-tooltip"
            style={{
              left: `${(points[hoveredPoint].x / width) * 100}%`,
              top: `${(points[hoveredPoint].y / height) * 100}%`,
            }}
          >
            <strong>{points[hoveredPoint].count} Incidents</strong>
            <small>{points[hoveredPoint].label}</small>
          </div>
        )}
      </div>

      <div className="sparkline-footer">
        <span>-12h ago</span>
        <span>-6h ago</span>
        <span>Now (Real-Time)</span>
      </div>
    </div>
  );
};

export default ActivitySparkline;
