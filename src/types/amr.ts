export interface AMR {
  id: string
  serialNumber: string
  name: string
  areaId: string
}

export interface Area {
  id: string
  name: string
  amrs: AMR[]
}

export interface WorkShift {
  id: string
  name: string
  startTime: string
  endTime: string
}

export interface AMRPerformanceData {
  amrId: string
  serialNumber: string
  // Thời gian làm việc (có tải vs không tải)
  loadedTime: number // phần trăm thời gian có tải
  unloadedTime: number // phần trăm thời gian không tải
  // Thời gian hoạt động tổng (bao gồm sạc, offline, standby)
  totalActiveTime: number // phần trăm thời gian hoạt động (làm việc + sạc + standby)
  totalInactiveTime: number // phần trăm thời gian không hoạt động (offline, bảo trì)
  maintenanceTime?: number // phần trăm thời gian bảo trì
  repairTime?: number // phần trăm thời gian sửa chữa
}

export type TimeFilter = "day" | "week" | "month"

export interface DateRange {
  startDate: Date
  endDate: Date
}
