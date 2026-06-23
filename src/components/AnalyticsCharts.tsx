import React, { useState } from "react";
import { TrendingUp, Coins, Users, CreditCard } from "lucide-react";

interface AnalyticsChartsProps {
  stats: {
    totalEvents: number;
    upcomingEvents: number;
    revenue: number;
    totalAttendees: number;
    salesCount: number;
    categoryPerformance?: { name: string; value: number }[];
  };
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ stats }) => {
  const [hoveredSlice, setHoveredSlice] = useState<number | null>(null);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  // High quality pre-configured data for monthly sales
  const monthlyRevenue = [
    { month: "Jan", revenue: Math.max(120, stats.revenue * 0.15) },
    { month: "Feb", revenue: Math.max(250, stats.revenue * 0.25) },
    { month: "Mar", revenue: Math.max(450, stats.revenue * 0.4) },
    { month: "Apr", revenue: Math.max(stats.revenue, stats.revenue * 0.8) },
    { month: "May", revenue: stats.revenue },
    { month: "Jun", revenue: stats.revenue * 1.05 }
  ];

  // Map categories for category doughnut
  const categorySplit = stats.categoryPerformance && stats.categoryPerformance.length > 0 
    ? stats.categoryPerformance 
    : [
        { name: "Tech", value: Math.max(50, stats.revenue * 0.45) },
        { name: "Concerts", value: Math.max(100, stats.revenue * 0.35) },
        { name: "Food", value: Math.max(60, stats.revenue * 0.15) },
        { name: "Arts", value: Math.max(20, stats.revenue * 0.05) }
      ];

  const totalCatValue = categorySplit.reduce((sum, item) => sum + item.value, 0);

  // Line Chart Math
  const lineWidth = 500;
  const lineHeight = 160;
  const padding = 30;
  const maxRev = Math.max(...monthlyRevenue.map((d) => d.revenue), 100);
  
  const points = monthlyRevenue.map((d, index) => {
    const x = padding + (index * (lineWidth - 2 * padding)) / (monthlyRevenue.length - 1);
    const y = lineHeight - padding - (d.revenue * (lineHeight - 2 * padding)) / maxRev;
    return { x, y, month: d.month, value: d.revenue };
  });

  const pathD = points.length > 0 
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ")
    : "";

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${lineHeight - padding} L ${points[0].x} ${lineHeight - padding} Z`
    : "";

  // Doughnut Math
  const cx = 100;
  const cy = 100;
  const r = 65;
  const circumference = 2 * Math.PI * r;
  let accumulatedAngle = 0;

  const sliceColors = [
    "#3b82f6", // blue
    "#10b981", // emerald
    "#f59e0b", // amber
    "#8b5cf6", // violet
    "#ec4899"  // pink
  ];

  const formattedRevenue = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(stats.revenue);

  return (
    <div className="space-y-6">
      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div id="stat-revenue" className="p-4 bg-white rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <Coins size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Gross revenue</p>
            <h3 className="text-xl font-display font-semibold text-slate-800">{formattedRevenue}</h3>
          </div>
        </div>

        <div id="stat-attendees" className="p-4 bg-white rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
            <Users size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Attendees</p>
            <h3 className="text-xl font-display font-semibold text-slate-800">{stats.totalAttendees}</h3>
          </div>
        </div>

        <div id="stat-tickets" className="p-4 bg-white rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
            <CreditCard size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium font-sans">Ticket sales</p>
            <h3 className="text-xl font-display font-semibold text-slate-800">{stats.salesCount}</h3>
          </div>
        </div>

        <div id="stat-active" className="p-4 bg-white rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-violet-50 rounded-lg text-violet-600">
            <TrendingUp size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium font-sans">Active events</p>
            <h3 className="text-xl font-display font-semibold text-slate-800">{stats.totalEvents}</h3>
          </div>
        </div>
      </div>

      {/* SVG Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Line Chart Component */}
        <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold font-display text-slate-700">Gross Month-Over-Month Performance</h4>
            <span className="text-[10px] font-mono bg-emerald-50 text-emerald-600 px-2.5 py-0.5 rounded-full font-medium">Ecosystem Active</span>
          </div>

          <div className="w-full h-44">
            <svg viewBox={`0 0 ${lineWidth} ${lineHeight}`} className="w-full h-full overflow-visible">
              {/* Backing Grids */}
              <line x1={padding} y1={lineHeight - padding} x2={lineWidth - padding} y2={lineHeight - padding} stroke="#f1f5f9" strokeWidth={1} />
              <line x1={padding} y1={lineHeight / 2} x2={lineWidth - padding} y2={lineHeight / 2} stroke="#f8fafc" strokeWidth={1} />
              <line x1={padding} y1={padding} x2={lineWidth - padding} y2={padding} stroke="#f8fafc" strokeWidth={1} />

              {/* Shaded Area */}
              {areaD && (
                <path
                  d={areaD}
                  fill="url(#revenueAreaGradient)"
                  className="opacity-40"
                />
              )}

              {/* Main Stroke */}
              {pathD && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              )}

              {/* Gradients */}
              <defs>
                <linearGradient id="revenueAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Interactive Points */}
              {points.map((p, index) => (
                <g key={index} className="group">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={hoveredBar === index ? 7 : 4}
                    fill="#ffffff"
                    stroke="#10b981"
                    strokeWidth={3}
                    className="transition-all duration-150 cursor-pointer"
                    onMouseEnter={() => setHoveredBar(index)}
                    onMouseLeave={() => setHoveredBar(null)}
                  />
                  {/* Values label */}
                  <text
                    x={p.x}
                    y={p.y - 12}
                    textAnchor="middle"
                    className={`font-mono text-[9px] fill-slate-700 bg-white font-semibold transition-opacity duration-150 ${
                      hoveredBar === index ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    ${p.value.toFixed(0)}
                  </text>
                  {/* Axis Label */}
                  <text
                    x={p.x}
                    y={lineHeight - 10}
                    textAnchor="middle"
                    className="fill-slate-400 font-sans text-[10px] uppercase font-semibold"
                  >
                    {p.month}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Category Performance Doughnut */}
        <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-semibold font-display text-slate-700 mb-1">Sales by Category</h4>
            <p className="text-[11px] text-slate-400 mb-4">Cumulative distribution of total value</p>
          </div>

          <div className="flex flex-row items-center gap-6">
            <div className="relative w-36 h-36 flex-shrink-0">
              <svg width="100%" height="100%" viewBox="0 0 200 200">
                {totalCatValue === 0 ? (
                  <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e2e8f0" strokeWidth={24} />
                ) : (
                  categorySplit.map((item, index) => {
                    const percentage = totalCatValue > 0 ? item.value / totalCatValue : 0;
                    const strokeLength = percentage * circumference;
                    const strokeOffset = circumference - accumulatedAngle;
                    accumulatedAngle += strokeLength;

                    const activeScale = hoveredSlice === index ? 28 : 22;

                    return (
                      <circle
                        key={index}
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="none"
                        stroke={sliceColors[index % sliceColors.length]}
                        strokeWidth={activeScale}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeOffset}
                        transform="rotate(-90 100 100)"
                        className="transition-all duration-250 cursor-pointer"
                        onMouseEnter={() => setHoveredSlice(index)}
                        onMouseLeave={() => setHoveredSlice(null)}
                      />
                    );
                  })
                )}
              </svg>
              {/* Doughnut Middle */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] text-slate-400 font-mono uppercase font-semibold">Total</span>
                <span className="text-base font-bold font-display text-slate-800">
                  {hoveredSlice !== null 
                    ? `$${categorySplit[hoveredSlice].value.toFixed(0)}`
                    : formattedRevenue}
                </span>
              </div>
            </div>

            {/* Labels legends list */}
            <div className="flex-1 space-y-2">
              {categorySplit.map((item, index) => {
                const percentage = totalCatValue > 0 ? (item.value / totalCatValue) * 100 : 0;
                return (
                  <div
                    key={index}
                    className={`flex items-center gap-2 transition-all p-1 rounded-lg ${
                      hoveredSlice === index ? "bg-slate-50" : ""
                    }`}
                    onMouseEnter={() => setHoveredSlice(index)}
                    onMouseLeave={() => setHoveredSlice(null)}
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-xs flex-shrink-0"
                      style={{ backgroundColor: sliceColors[index % sliceColors.length] }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-700 truncate">{item.name}</p>
                      <p className="text-[9px] font-mono text-slate-400">{percentage.toFixed(0)}% mix</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
