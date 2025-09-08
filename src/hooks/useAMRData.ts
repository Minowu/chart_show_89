"use client"

import { useState, useEffect } from "react"
import type { Area, AMRPerformanceData, TimeFilter, DateRange } from "../types/amr"
import mockPerformance from "../data/amrPerformance.mock.json"

// Merge JSON mock with current area AMRs; fallback sinh ngẫu nhiên nếu thiếu
const generateMockPerformanceData = (areas: Area[], selectedAreaId: string): AMRPerformanceData[] => {
  const selectedArea = areas.find((area) => area.id === selectedAreaId)
  if (!selectedArea) return []

  return selectedArea.amrs.map((amr) => {
    const preset = (mockPerformance as Array<any>).find((p) => p.serialNumber === amr.serialNumber)

    const loadedTime = preset?.loadedTime ?? Math.round(Math.random() * 50 + 30)
    const unloadedTime = preset?.unloadedTime ?? Math.max(0, 100 - loadedTime)

    const totalActiveTime = preset?.totalActiveTime ?? Math.round(Math.random() * 30 + 60)
    const totalInactiveTime = preset?.totalInactiveTime ?? Math.max(0, 100 - totalActiveTime)

    const maintenanceTime = preset?.maintenanceTime ?? Math.min(totalInactiveTime, Math.round(totalInactiveTime * Math.random()))
    const remainingAfterMaintenance = Math.max(0, totalInactiveTime - maintenanceTime)
    const repairTime = preset?.repairTime ?? Math.min(remainingAfterMaintenance, Math.round(remainingAfterMaintenance * Math.random()))

    return {
      amrId: amr.id,
      serialNumber: amr.serialNumber,
      loadedTime,
      unloadedTime,
      totalActiveTime,
      totalInactiveTime,
      maintenanceTime,
      repairTime,
    }
  })
}

export const useAMRData = (areas: Area[], selectedAreaId: string, timeFilter: TimeFilter, dateRange: DateRange) => {
  const [performanceData, setPerformanceData] = useState<AMRPerformanceData[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    console.log("[v0] useAMRData effect triggered", { areas, selectedAreaId, timeFilter, dateRange })
    setLoading(true)

    // Simulate API call
    const timer = setTimeout(() => {
      const data = generateMockPerformanceData(areas, selectedAreaId)
      console.log("[v0] Generated mock data:", data)
      setPerformanceData(data)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [areas, selectedAreaId, timeFilter, dateRange])

  return { performanceData, loading }
}
