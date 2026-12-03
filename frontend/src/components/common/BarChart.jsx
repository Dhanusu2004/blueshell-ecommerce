export default function BarChart({ data, height = 220, formatValue = (v) => String(v) }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const barAreaHeight = height - 44;
  const barWidth = 56;
  const gap = 28;
  const chartWidth = data.length * barWidth + (data.length - 1) * gap;

  return (
    <div className="w-full overflow-x-auto">
      <svg width="100%" height={height} viewBox={`0 0 ${Math.max(chartWidth, 100)} ${height}`} preserveAspectRatio="xMidYMid meet">
        {data.map((d, i) => {
          const h = Math.max((d.value / max) * barAreaHeight, d.value > 0 ? 4 : 0);
          const x = i * (barWidth + gap);
          const y = height - 30 - h;
          return (
            <g key={i}>
              <rect x={x} y={y} width={barWidth} height={h} rx={8} fill="#2563eb" />
              <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" className="fill-gray-700 text-xs font-semibold">
                {formatValue(d.value)}
              </text>
              <text x={x + barWidth / 2} y={height - 10} textAnchor="middle" className="fill-gray-500 text-xs">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
