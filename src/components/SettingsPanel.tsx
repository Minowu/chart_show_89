"use client"

import type React from "react"
import { useState } from "react"
import { Settings, Plus, Trash2, ArrowRightLeft } from "lucide-react"
import type { Area, WorkShift } from "../types/amr"

interface SettingsPanelProps {
  areas: Area[]
  workShifts: WorkShift[]
  selectedAreaId: string
  onAreaChange: (areaId: string) => void
  onAreasUpdate: (areas: Area[]) => void
  onWorkShiftsUpdate: (shifts: WorkShift[]) => void
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  areas,
  workShifts,
  selectedAreaId,
  onAreaChange,
  onAreasUpdate,
  onWorkShiftsUpdate,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"areas" | "shifts" | "transfer">("areas")
  const [transferFrom, setTransferFrom] = useState("")
  const [transferTo, setTransferTo] = useState("")
  const [selectedAmr, setSelectedAmr] = useState("")

  const handleTransferAMR = () => {
    if (!transferFrom || !transferTo || !selectedAmr || transferFrom === transferTo) return

    const updatedAreas = areas.map((area) => {
      if (area.id === transferFrom) {
        return {
          ...area,
          amrs: area.amrs.filter((amr) => amr.id !== selectedAmr),
        }
      }
      if (area.id === transferTo) {
        const amrToTransfer = areas.find((a) => a.id === transferFrom)?.amrs.find((amr) => amr.id === selectedAmr)

        if (amrToTransfer) {
          return {
            ...area,
            amrs: [...area.amrs, { ...amrToTransfer, areaId: transferTo }],
          }
        }
      }
      return area
    })

    onAreasUpdate(updatedAreas)
    setSelectedAmr("")
    setTransferFrom("")
    setTransferTo("")
  }

  const addWorkShift = () => {
    const newShift: WorkShift = {
      id: `shift-${Date.now()}`,
      name: `Ca ${workShifts.length + 1}`,
      startTime: "08:00",
      endTime: "17:00",
    }
    onWorkShiftsUpdate([...workShifts, newShift])
  }

  const removeWorkShift = (shiftId: string) => {
    onWorkShiftsUpdate(workShifts.filter((shift) => shift.id !== shiftId))
  }

  const updateWorkShift = (shiftId: string, field: keyof WorkShift, value: string) => {
    onWorkShiftsUpdate(workShifts.map((shift) => (shift.id === shiftId ? { ...shift, [field]: value } : shift)))
  }

  return (
    <div className="settings-root">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-primary"
      >
        <Settings size={20} />
        Cài đặt
      </button>

      {isOpen && (
        <div className="settings-popover">
          <div className="settings-section">
            <h3 className="settings-title">Cài đặt hệ thống</h3>
          </div>

          <div className="tabs">
            <button
              onClick={() => setActiveTab("areas")}
              className={`tab-button ${activeTab === "areas" ? "active" : ""}`}
            >
              Khu vực
            </button>
            <button
              onClick={() => setActiveTab("shifts")}
              className={`tab-button ${activeTab === "shifts" ? "active" : ""}`}
            >
              Ca làm việc
            </button>
            <button
              onClick={() => setActiveTab("transfer")}
              className={`tab-button ${activeTab === "transfer" ? "active" : ""}`}
            >
              Chuyển AMR
            </button>
          </div>

          <div className="panel">
            {activeTab === "areas" && (
              <div>
                <div className="field">
                  <label className="label">Chọn khu vực hiện tại:</label>
                  <select
                    value={selectedAreaId}
                    onChange={(e) => onAreaChange(e.target.value)}
                    className="select"
                  >
                    {areas.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.name} ({area.amrs.length} AMR)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <h4 className="settings-title" style={{ fontSize: "0.95rem", marginBottom: 8 }}>AMR trong khu vực:</h4>
                  <div className="list">
                    {areas
                      .find((a) => a.id === selectedAreaId)
                      ?.amrs.map((amr) => (
                        <div key={amr.id} className="list-item">
                          <span style={{ fontSize: 14 }}>
                            {amr.name} ({amr.serialNumber})
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "shifts" && (
              <div>
                <div className="card-header" style={{ marginBottom: 8 }}>
                  <h4 className="settings-title">Ca làm việc</h4>
                  <button onClick={addWorkShift} className="btn btn-green" style={{ padding: '4px 8px', fontSize: 14 }}>
                    <Plus size={16} />
                    Thêm ca
                  </button>
                </div>

                <div className="list">
                  {workShifts.map((shift) => (
                    <div key={shift.id} className="card">
                      <div className="card-header" style={{ marginBottom: 8 }}>
                        <input
                          type="text"
                          value={shift.name}
                          onChange={(e) => updateWorkShift(shift.id, "name", e.target.value)}
                          className="input"
                        />
                        <button onClick={() => removeWorkShift(shift.id)} className="btn btn-red" style={{ background: 'transparent', border: 'none' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="actions">
                        <input
                          type="time"
                          value={shift.startTime}
                          onChange={(e) => updateWorkShift(shift.id, "startTime", e.target.value)}
                          className="input"
                        />
                        <span className="self-center">-</span>
                        <input
                          type="time"
                          value={shift.endTime}
                          onChange={(e) => updateWorkShift(shift.id, "endTime", e.target.value)}
                          className="input"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "transfer" && (
              <div>
                <h4 className="settings-title">Chuyển AMR giữa các khu vực</h4>

                <div className="field">
                  <label className="label">Từ khu vực:</label>
                  <select
                    value={transferFrom}
                    onChange={(e) => {
                      setTransferFrom(e.target.value)
                      setSelectedAmr("")
                    }}
                    className="select"
                  >
                    <option value="">Chọn khu vực</option>
                    {areas.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.name}
                      </option>
                    ))}
                  </select>
                </div>

                {transferFrom && (
                  <div>
                    <label className="label">Chọn AMR:</label>
                    <select
                      value={selectedAmr}
                      onChange={(e) => setSelectedAmr(e.target.value)}
                      className="select"
                    >
                      <option value="">Chọn AMR</option>
                      {areas
                        .find((a) => a.id === transferFrom)
                        ?.amrs.map((amr) => (
                          <option key={amr.id} value={amr.id}>
                            {amr.name} ({amr.serialNumber})
                          </option>
                        ))}
                    </select>
                  </div>
                )}

                <div className="field">
                  <label className="label">Đến khu vực:</label>
                  <select
                    value={transferTo}
                    onChange={(e) => setTransferTo(e.target.value)}
                    className="select"
                  >
                    <option value="">Chọn khu vực</option>
                    {areas
                      .filter((area) => area.id !== transferFrom)
                      .map((area) => (
                        <option key={area.id} value={area.id}>
                          {area.name}
                        </option>
                      ))}
                  </select>
                </div>

                <button onClick={handleTransferAMR} disabled={!transferFrom || !transferTo || !selectedAmr} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  <ArrowRightLeft size={16} />
                  Chuyển AMR
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
