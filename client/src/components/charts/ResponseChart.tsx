
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

type Point = {
  timestamp: string;
  averageResponseTimeMs: number;
};

export default function ResponseChart({ data }: { data: Point[] }) {
  const points = data.map((point) => ({
    ...point,
    time: new Date(point.timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));

  return (
    <div className="chart-container">
      {points.length === 0 ? (
        <div className="empty-chart">No response-time data recorded yet.</div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 12, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="responseFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a1a1aa" stopOpacity={0.16} />
                <stop offset="95%" stopColor="#a1a1aa" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="#242424" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fill: "#737373", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={35}
            />
            <YAxis
              tick={{ fill: "#737373", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `${value}ms`}
            />
            <Tooltip
              contentStyle={{
                background: "#111111",
                border: "1px solid #303030",
                borderRadius: 3,
                color: "#ededed",
                fontSize: 12,
              }}
              formatter={(value) => [`${Number(value).toFixed(1)} ms`, "Response time"]}
            />
            <Area
              type="monotone"
              dataKey="averageResponseTimeMs"
              stroke="#d4d4d8"
              strokeWidth={1.6}
              fill="url(#responseFill)"
              dot={false}
              activeDot={{ r: 3, fill: "#ffffff", stroke: "#111111" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}