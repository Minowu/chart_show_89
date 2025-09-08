import type React from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import type { AMRPerformanceData } from "../../types/amr"

interface ActivityChartProps {
  data: AMRPerformanceData[]
  chartType: "bar" | "pie"
  totalHours?: number
}

const COLORS = ["#10B981", "#F59E0B"]

export const ActivityChart: React.FC<ActivityChartProps> = ({ data, chartType, totalHours = 24 }) => {
  console.log("[v0] ActivityChart render - data:", data, "chartType:", chartType)

  if (!data || data.length === 0) {
    return (
      <div className="card-padded">
        <h3 className="card-title-center">Thời gian hoạt động tổng</h3>
        <div className="chart-area chart-area-center text-muted-center" style={{ height: 256 }}>Không có dữ liệu để hiển thị</div>
      </div>
    )
  }

  const barData = data.map((item) => ({
    name: item.serialNumber,
    "Hoạt động": item.totalActiveTime,
    "Bảo trì": item.maintenanceTime ?? 0,
    "Sửa chữa": item.repairTime ?? 0,
    "Không hoạt động khác": Math.max(0, (item.totalInactiveTime ?? 0) - (item.maintenanceTime ?? 0) - (item.repairTime ?? 0)),
  }))

  const pieData = [
    {
      name: "Hoạt động",
      value: data.reduce((sum, item) => sum + item.totalActiveTime, 0) / data.length,
      color: "#10B981",
    },
    {
      name: "Bảo trì",
      value:
        data.reduce((sum, item) => sum + (item.maintenanceTime ?? 0), 0) / data.length,
      color: "#F59E0B",
    },
    {
      name: "Sửa chữa",
      value:
        data.reduce((sum, item) => sum + (item.repairTime ?? 0), 0) / data.length,
      color: "#ef4444",
    },
    {
      name: "Không hoạt động khác",
      value:
        data.reduce((sum, item) => sum + Math.max(0, (item.totalInactiveTime ?? 0) - (item.maintenanceTime ?? 0) - (item.repairTime ?? 0)), 0) /
        data.length,
      color: "#9ca3af",
    },
  ]

  console.log("[v0] ActivityChart - barData:", barData, "pieData:", pieData)

  if (chartType === "bar") {
    return (
      <div className="card-padded">
        <h3 className="card-title-center">Thời gian hoạt động tổng theo từng AMR</h3>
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
              <Bar dataKey="Hoạt động" stackId="a" fill="#10B981" />
              <Bar dataKey="Bảo trì" stackId="a" fill="#F59E0B" />
              <Bar dataKey="Sửa chữa" stackId="a" fill="#ef4444" />
              <Bar dataKey="Không hoạt động khác" stackId="a" fill="#9ca3af" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="legend">
          <div className="legend-item"><span className="legend-color" style={{ background: '#10B981' }} />Hoạt động: <span className="legend-value">{(data.reduce((s, i) => s + i.totalActiveTime, 0) / data.length).toFixed(1)}%</span></div>
          <div className="legend-item"><span className="legend-color" style={{ background: '#F59E0B' }} />Bảo trì: <span className="legend-value">{(data.reduce((s, i) => s + (i.maintenanceTime ?? 0), 0) / data.length).toFixed(1)}%</span></div>
          <div className="legend-item"><span className="legend-color" style={{ background: '#ef4444' }} />Sửa chữa: <span className="legend-value">{(data.reduce((s, i) => s + (i.repairTime ?? 0), 0) / data.length).toFixed(1)}%</span></div>
          <div className="legend-item"><span className="legend-color" style={{ background: '#9ca3af' }} />Không hoạt động khác: <span className="legend-value">{(data.reduce((s, i) => s + Math.max(0, (i.totalInactiveTime ?? 0) - (i.maintenanceTime ?? 0) - (i.repairTime ?? 0)), 0) / data.length).toFixed(1)}%</span></div>
        </div>
      </div>
    )
  }

  return (
    <div className="card-padded">
      <h3 className="card-title-center">Tổng thời gian hoạt động</h3>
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
