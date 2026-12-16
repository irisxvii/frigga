
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

type Point = {
  timestamp: string;
  averageResponseTimeMs: number;
  minimumResponseTimeMs?: number;
  maximumResponseTimeMs?: number;
  checks: number;
};

function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;

  const point = payload[0].payload;

  return (
    <div className="response-tooltip">
      <span>{formatTime(point.timestamp)}</span>
      <strong>
        {Number(point.averageResponseTimeMs).toFixed(1)} ms
      </strong>
      <small>{point.checks} checks</small>
    </div>
  );
}

export default function ResponseChart({
  data,
}: {
  data: Point[];
}) {
  const points = [...data].sort(
    (a, b) =>
      new Date(a.timestamp).getTime() -
      new Date(b.timestamp).getTime()
  );

  return (
    <div className="chart-container">
      {points.length === 0 ? (
        <div className="empty-chart">
          No response-time data recorded yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={points}
            margin={{ top: 12, right: 12, left: -16, bottom: 0 }}
          >
            <CartesianGrid
              stroke="#202020"
              vertical={false}
              strokeDasharray="0"
            />

            <XAxis
              dataKey="timestamp"
              tickFormatter={formatTime}
              tick={{ fill: "#777", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={40}
              tickMargin={12}
            />

            <YAxis
              tick={{ fill: "#777", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `${value}ms`}
              width={55}
              domain={["auto", "auto"]}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                stroke: "#666",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
            />

            <Line
              type="linear"
              dataKey="averageResponseTimeMs"
              stroke="#e5e5e5"
              strokeWidth={1.5}
              dot={false}
              activeDot={{
                r: 3,
                fill: "#fff",
                stroke: "#111",
                strokeWidth: 1,
              }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
