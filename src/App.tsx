"use client"

import { useState } from "react"
import { SettingsPanel } from "./components/SettingsPanel"
import { TimeFilters } from "./components/TimeFilters"
import { LoadWorkChart } from "./components/charts/LoadWorkChart"
import { ActivityChart } from "./components/charts/ActivityChart"
import { useAMRData } from "./hooks/useAMRData"
import type { Area, WorkShift, TimeFilter, DateRange } from "./types/amr"
import { BarChart3, PieChart } from "lucide-react"
import areasMock from "./data/areas.mock.json"
import workShiftsMock from "./data/workShifts.mock.json"

// Mock initial data
const initialAreas: Area[] = areasMock as unknown as Area[]

const initialWorkShifts: WorkShift[] = workShiftsMock as unknown as WorkShift[]

function App() {
  const [areas, setAreas] = useState<Area[]>(initialAreas)
  const [workShifts, setWorkShifts] = useState<WorkShift[]>(initialWorkShifts)
  const [selectedAreaId, setSelectedAreaId] = useState(initialAreas[0].id)
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("day")
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: new Date(),
    endDate: new Date(),
  })
  const [chartView, setChartView] = useState<"bar" | "pie">("bar")

  const { performanceData, loading } = useAMRData(areas, selectedAreaId, timeFilter, dateRange)

  const selectedArea = areas.find((area) => area.id === selectedAreaId)

  console.log("[v0] Performance data:", performanceData)
  console.log("[v0] Loading state:", loading)
  console.log("[v0] Selected area:", selectedArea)

  const rawHours = Math.max(0, (dateRange.endDate.getTime() - dateRange.startDate.getTime()) / 3600000)
  const totalHours = rawHours > 0
    ? rawHours
    : ((): number => {
        if (timeFilter === "day") return 24
        if (timeFilter === "week") return 24 * 7
        if (timeFilter === "month") {
          const d = dateRange.startDate
          const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
          return daysInMonth * 24
        }
        return 24
      })()

  return (
    <div className="app-min-screen">
      <div className="app-container">
        {/* Header */}
        <div className="app-header">
          <h1 className="app-title">Dashboard Hiệu suất AMR</h1>
          <p className="app-subtitle">Theo dõi và phân tích hiệu suất hoạt động của các robot AMR</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-4 mb-6">
          <SettingsPanel
            areas={areas}
            workShifts={workShifts}
            selectedAreaId={selectedAreaId}
            onAreaChange={setSelectedAreaId}
            onAreasUpdate={setAreas}
            onWorkShiftsUpdate={setWorkShifts}
          />

          <div className="flex-1">
            <TimeFilters
              timeFilter={timeFilter}
              dateRange={dateRange}
              onTimeFilterChange={setTimeFilter}
              onDateRangeChange={setDateRange}
            />
          </div>
        </div>

        {/* Current Area Info */}
        <div className="card mb-6">
          <div className="card-header">
            <div>
              <h2 className="card-title">{selectedArea?.name}</h2>
              <p className="text-muted">{selectedArea?.amrs.length} AMR đang hoạt động</p>
            </div>
            <div className="actions">
              <button
                onClick={() => setChartView("bar")}
                className={`btn ${chartView === "bar" ? "btn-primary" : ""}`}
              >
                <BarChart3 size={16} />
                <span>Biểu đồ cột</span>
              </button>
              <button
                onClick={() => setChartView("pie")}
                className={`btn ${chartView === "pie" ? "btn-primary" : ""}`}
              >
                <PieChart size={16} />
                <span>Biểu đồ tròn</span>
              </button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="centered" style={{ padding: 48 }}>
            <div className="spinner"></div>
            <span style={{ marginLeft: 12 }} className="text-muted">Đang tải dữ liệu...</span>
          </div>
        )}

        {/* Charts */}
        {!loading && performanceData.length > 0 && (
          <div className="grid-2">
            {chartView === "bar" ? (
              <>
                {/* Bar Charts View */}
                <LoadWorkChart data={performanceData} chartType="bar" totalHours={totalHours} />
                <ActivityChart data={performanceData} chartType="bar" totalHours={totalHours} />
              </>
            ) : (
              <>
                {/* Pie Charts View */}
                <LoadWorkChart data={performanceData} chartType="pie" totalHours={totalHours} />
                <ActivityChart data={performanceData} chartType="pie" totalHours={totalHours} />
              </>
            )}
          </div>
        )}

        {/* No Data State */}
        {!loading && performanceData.length === 0 && (
          <div style={{ textAlign: "center", padding: 48 }}>
            <div className="text-muted mb-4">
              <BarChart3 size={48} />
            </div>
            <h3 className="card-title" style={{ marginBottom: 8 }}>Không có dữ liệu</h3>
            <p className="text-muted">Không tìm thấy dữ liệu AMR cho khu vực và thời gian đã chọn.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
