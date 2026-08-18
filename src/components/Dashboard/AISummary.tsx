/**
 * -------------------------------------------------------
 * Component Name : AISummary
 * Description    : "Backtest Summary" panel. Renders a donut
 *                   chart of profitable vs unprofitable
 *                   backtests, a legend, and the best / worst
 *                   performing strategy callouts.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import Card from "../Common/Card";
import SectionTitle from "../Common/SectionTitle";

const donutData = [
  { name: "Profitable", value: 99, color: "#22C55E" },
  { name: "Unprofitable", value: 57, color: "#EF4444" },
];

function AISummary() {
  return (
    <Card>
      {/* ======================================
          Header
      ====================================== */}
      <SectionTitle title="Backtest Summary" />

      {/* ======================================
          Donut Chart + Legend
      ====================================== */}
      <div className="flex items-center gap-4">
        <div className="relative w-[140px] h-[140px] flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutData}
                dataKey="value"
                nameKey="name"
                innerRadius={44}
                outerRadius={62}
                startAngle={90}
                endAngle={-270}
                stroke="none"
              >
                {donutData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          {/* Center Label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-text">156</span>
            <span className="text-xs text-muted">Total</span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-success mt-1 flex-shrink-0" />
            <div>
              <p className="text-sm text-text">Profitable</p>
              <p className="text-xs text-muted">99 (63.46%)</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-danger mt-1 flex-shrink-0" />
            <div>
              <p className="text-sm text-text">Unprofitable</p>
              <p className="text-xs text-muted">57 (36.54%)</p>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================
          Best / Worst Strategy
      ====================================== */}
      <div className="grid grid-cols-2 gap-4 pt-5 mt-5 border-t border-border">
        <div>
          <p className="text-xs text-muted mb-1">Best Strategy</p>
          <p className="text-sm font-semibold text-success">MACD Momentum</p>
        </div>
        <div>
          <p className="text-xs text-muted mb-1">Worst Strategy</p>
          <p className="text-sm font-semibold text-danger">RSI Mean Reversion</p>
        </div>
      </div>
    </Card>
  );
}

export default AISummary;
