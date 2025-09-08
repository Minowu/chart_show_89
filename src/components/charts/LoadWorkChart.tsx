import type React from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import type { AMRPerformanceData } from "../../types/amr"

interface LoadWorkChartProps {
  data: AMRPerformanceData[]
  chartType: "bar" | "pie"
  totalHours?: number
}

const COLORS = ["#3B82F6", "#EF4444", "#10B981", "#F59E0B"]

export const LoadWorkChart: React.FC<LoadWorkChartProps> = ({ data, chartType, totalHours = 24 }) => {
  console.log("[v0] LoadWorkChart render - data:", data, "chartType:", chartType)

  if (!data || data.length === 0) {
    return (
      <div className="card-padded">
        <h3 className="card-title-center">Thời gian làm việc có tải/không tải</h3>
        <div className="chart-area chart-area-center text-muted-center" style={{ height: 256 }}>Không có dữ liệu để hiển thị</div>
      </div>
    )
  }

  const barData = data.map((item) => ({
    name: item.serialNumber,
    "Có tải": item.loadedTime,
    "Không tải": item.unloadedTime,
  }))

  const pieData = [
    {
      name: "Có tải",
      value: data.reduce((sum, item) => sum + item.loadedTime, 0) / data.length,
      color: "#3B82F6",
    },
    {
      name: "Không tải",
      value: data.reduce((sum, item) => sum + item.unloadedTime, 0) / data.length,
      color: "#EF4444",
    },
  ]

  console.log("[v0] LoadWorkChart - barData:", barData, "pieData:", pieData)

  if (chartType === "bar") {
    return (
      <div className="card-padded">
        <h3 className="card-title-center">Thời gian làm việc có tải/không tải theo từng AMR</h3>
        <div className="chart-area">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} fontSize={12} interval={0} />
              <YAxis label={{ value: "Phần trăm (%)", angle: -90, position: "insideLeft" }} domain={[0, 100]} />
              <Tooltip
                formatter={(value: number) => [`${value.toFixed(1)}%`, ""]}
                labelFormatter={(label) => `AMR: ${label}`}
              />
              <Bar dataKey="Có tải" stackId="a" fill="#3B82F6" />
              <Bar dataKey="Không tải" stackId="a" fill="#EF4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="legend">
          <div className="legend-item"><span className="legend-color" style={{ background: '#3B82F6' }} />Có tải: <span className="legend-value">{(data.reduce((s, i) => s + i.loadedTime, 0) / data.length).toFixed(1)}%</span></div>
          <div className="legend-item"><span className="legend-color" style={{ background: '#EF4444' }} />Không tải: <span className="legend-value">{(data.reduce((s, i) => s + i.unloadedTime, 0) / data.length).toFixed(1)}%</span></div>
        </div>
      </div>
    )
  }

  return (
    <div className="card-padded">
      <h3 className="card-title-center">Tổng thời gian làm việc có tải/không tải</h3>
      <div className="chart-area chart-area-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => {
                const hours = (Number(value) / 100) * totalHours
                return `${name}: ${hours.toFixed(1)}h`
              }}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => `${((value as number) / 100 * totalHours).toFixed(1)}h`} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="legend">
        {pieData.map((p) => (
          <div key={p.name} className="legend-item">
            <span className="legend-color" style={{ background: p.color }} />
            {p.name}: <span className="legend-value">{p.value.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
