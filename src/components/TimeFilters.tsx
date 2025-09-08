"use client"

import type React from "react"
import { Calendar, Clock } from "lucide-react"
import type { TimeFilter, DateRange } from "../types/amr"
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  setHours,
  setMinutes,
  setSeconds,
  setMilliseconds,
} from "date-fns"
import { vi } from "date-fns/locale"

interface TimeFiltersProps {
  timeFilter: TimeFilter
  dateRange: DateRange
  onTimeFilterChange: (filter: TimeFilter) => void
  onDateRangeChange: (range: DateRange) => void
}

export const TimeFilters: React.FC<TimeFiltersProps> = ({
  timeFilter,
  dateRange,
  onTimeFilterChange,
  onDateRangeChange,
}) => {
  const handleDateChange = (date: string) => {
    const selectedDate = new Date(date)
    let newRange: DateRange

    switch (timeFilter) {
      case "day":
        const dayStart = setMilliseconds(setSeconds(setMinutes(setHours(selectedDate, 0), 0), 0), 0)
        const dayEnd = setMilliseconds(setSeconds(setMinutes(setHours(selectedDate, 23), 59), 59), 999)
        newRange = {
          startDate: dayStart,
          endDate: dayEnd,
        }
        break
      case "week":
        const weekStart = setMilliseconds(
          setSeconds(setMinutes(setHours(startOfWeek(selectedDate, { weekStartsOn: 1 }), 0), 0), 0),
          0,
        )
        const weekEnd = setMilliseconds(
          setSeconds(setMinutes(setHours(endOfWeek(selectedDate, { weekStartsOn: 1 }), 23), 59), 59),
          999,
        )
        newRange = {
          startDate: weekStart,
          endDate: weekEnd,
        }
        break
      case "month":
        const monthStart = setMilliseconds(setSeconds(setMinutes(setHours(startOfMonth(selectedDate), 0), 0), 0), 0)
        const monthEnd = setMilliseconds(setSeconds(setMinutes(setHours(endOfMonth(selectedDate), 23), 59), 59), 999)
        newRange = {
          startDate: monthStart,
          endDate: monthEnd,
        }
        break
      default:
        newRange = { startDate: selectedDate, endDate: selectedDate }
    }

    onDateRangeChange(newRange)
  }

  const getDateInputValue = () => {
    return format(dateRange.startDate, "yyyy-MM-dd")
  }

  const getDisplayText = () => {
    switch (timeFilter) {
      case "day":
        return format(dateRange.startDate, "dd/MM/yyyy", { locale: vi })
      case "week":
        return `${format(dateRange.startDate, "dd/MM")} - ${format(dateRange.endDate, "dd/MM/yyyy")}`
      case "month":
        return format(dateRange.startDate, "MM/yyyy", { locale: vi })
      default:
        return ""
    }
  }

  return (
    <div className="toolbar">
      <div className="toolbar-label">
        <Clock size={20} />
        <span style={{ fontSize: 14, fontWeight: 500 }}>Bộ lọc thời gian:</span>
      </div>

      {/* Bộ lọc loại thời gian */}
      <div className="segmented">
        {(["day", "week", "month"] as TimeFilter[]).map((filter) => (
          <button
            key={filter}
            onClick={() => onTimeFilterChange(filter)}
            className={`segment-btn ${timeFilter === filter ? "active" : ""}`}
          >
            {filter === "day" && "Ngày"}
            {filter === "week" && "Tuần"}
            {filter === "month" && "Tháng"}
          </button>
        ))}
      </div>

      {/* Bộ lọc chọn ngày */}
      <div className="toolbar-label">
        <Calendar size={20} />
        <div className="toolbar-label">
          <input
            type="date"
            value={getDateInputValue()}
            onChange={(e) => handleDateChange(e.target.value)}
            className="date-input"
          />
          <span className="text-muted" style={{ fontSize: 14 }}>({getDisplayText()})</span>
        </div>
      </div>

      {/* Hiển thị khoảng thời gian được chọn */}
      <div className="ml-auto text-muted" style={{ fontSize: 14 }}>
        <span style={{ fontWeight: 500 }}>Khoảng thời gian: </span>
        {timeFilter === "day" && "Trong ngày (00:00-23:59)"}
        {timeFilter === "week" && "Cả tuần (T2-CN)"}
        {timeFilter === "month" && "Cả tháng (01-cuối tháng)"}
      </div>
    </div>
  )
}
