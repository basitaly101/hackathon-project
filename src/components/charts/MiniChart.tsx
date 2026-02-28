import React from 'react';

// Simple Line Chart
interface LineChartProps {
  data: number[];
  color?: string;
  height?: number;
  width?: number;
  showArea?: boolean;
  showDots?: boolean;
  labels?: string[];
}

export const SimpleLineChart: React.FC<LineChartProps> = ({
  data, color = '#7C3AED', height = 200, width = 600, showArea = true, showDots = true, labels,
}) => {
  if (!data.length) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const padding = 40;
  const chartW = width - padding * 2;
  const chartH = height - padding * 2;

  const points = data.map((v, i) => ({
    x: padding + (i / Math.max(data.length - 1, 1)) * chartW,
    y: padding + chartH - ((v - min) / range) * chartH,
  }));

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L ${points[points.length - 1].x} ${padding + chartH} L ${points[0].x} ${padding + chartH} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
      <defs>
        <linearGradient id={`area-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => (
        <line key={i} x1={padding} y1={padding + chartH * pct} x2={width - padding} y2={padding + chartH * pct}
          stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
      ))}
      {/* Area */}
      {showArea && <path d={areaD} fill={`url(#area-${color.replace('#', '')})`} />}
      {/* Line */}
      <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Dots */}
      {showDots && points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill="white" stroke={color} strokeWidth="2" />
          {labels && labels[i] && (
            <text x={p.x} y={padding + chartH + 18} textAnchor="middle" className="fill-slate-400 dark:fill-slate-500" fontSize="10">
              {labels[i]}
            </text>
          )}
        </g>
      ))}
      {/* Y-axis labels */}
      {[0, 0.5, 1].map((pct, i) => (
        <text key={i} x={padding - 8} y={padding + chartH * (1 - pct) + 4} textAnchor="end" className="fill-slate-400 dark:fill-slate-500" fontSize="10">
          {Math.round(min + range * pct)}
        </text>
      ))}
    </svg>
  );
};

// Simple Bar Chart
interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  height?: number;
  barColor?: string;
}

export const SimpleBarChart: React.FC<BarChartProps> = ({ data, height = 220, barColor = '#7C3AED' }) => {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="flex items-end gap-2 justify-between" style={{ height }}>
      {data.map((item, i) => {
        const barH = (item.value / max) * (height - 40);
        return (
          <div key={i} className="flex flex-col items-center gap-1 flex-1 min-w-0 group">
            <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
              {item.value}
            </span>
            <div
              className="w-full max-w-[40px] rounded-t-lg transition-all duration-500 ease-out hover:opacity-80"
              style={{
                height: barH,
                background: item.color || barColor,
                minHeight: 4,
              }}
            />
            <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate w-full text-center">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// Simple Donut Chart
interface DonutChartProps {
  data: { label: string; value: number; color: string }[];
  size?: number;
  strokeWidth?: number;
}

export const SimpleDonutChart: React.FC<DonutChartProps> = ({ data, size = 200, strokeWidth = 35 }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-4">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {data.map((item, i) => {
          const pct = item.value / total;
          const dashArray = pct * circumference;
          const dashOffset = -offset * circumference;
          offset += pct;
          return (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${dashArray} ${circumference - dashArray}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="transition-all duration-700"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          );
        })}
        <text x={size / 2} y={size / 2 - 6} textAnchor="middle" className="fill-slate-900 dark:fill-white font-bold" fontSize="24">
          {total}
        </text>
        <text x={size / 2} y={size / 2 + 14} textAnchor="middle" className="fill-slate-400" fontSize="11">
          Total
        </text>
      </svg>
      <div className="flex flex-wrap gap-3 justify-center">
        {data.map((item, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-xs text-slate-600 dark:text-slate-400">{item.label} ({item.value})</span>
          </div>
        ))}
      </div>
    </div>
  );
};
