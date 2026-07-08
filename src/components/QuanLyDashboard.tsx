/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Room, RoomStatus, UsageHistory, Meeting, MeetingStatus } from "../types";
import {
  DoorOpen,
  Plus,
  Edit2,
  Trash2,
  Tv,
  Camera,
  Mic,
  FileSpreadsheet,
  CheckCircle,
  AlertTriangle,
  Wrench,
  Search,
  Filter,
  History,
  Activity,
  PlusCircle,
  Clock,
  Briefcase
} from "lucide-react";

interface QuanLyDashboardProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  rooms: Room[];
  meetings: Meeting[];
  onAddRoom: (newRoom: Room) => void;
  onUpdateRoom: (updatedRoom: Room) => void;
  onDeleteRoom: (roomId: string) => void;
  usageHistory: UsageHistory[];
  editingRoom: Room | null;
  setEditingRoom: (room: Room | null) => void;
  onShowToast: (msg: string, type: "success" | "error" | "info" | "warning") => void;
}

export default function QuanLyDashboard({
  activeTab,
  setActiveTab,
  rooms,
  meetings,
  onAddRoom,
  onUpdateRoom,
  onDeleteRoom,
  usageHistory,
  editingRoom,
  setEditingRoom,
  onShowToast,
}: QuanLyDashboardProps) {
  
  // Add / Edit Room Form States
  const [roomName, setRoomName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [roomSeats, setRoomSeats] = useState<number>(10);
  const [roomEquipment, setRoomEquipment] = useState<string[]>([]);
  const [roomStatus, setRoomStatus] = useState<RoomStatus>(RoomStatus.Trong);
  const [roomFreeTime, setRoomFreeTime] = useState("08:00 - 12:00, 14:00 - 18:00");
  const [formError, setFormError] = useState("");

  // History filters
  const [filterRoomId, setFilterRoomId] = useState("all");
  const [filterTimeLimit, setFilterTimeLimit] = useState("all");
  const [filterHistoryDate, setFilterHistoryDate] = useState("");

  // Load editing room details
  useEffect(() => {
    if (editingRoom) {
      setRoomCode(editingRoom.id);
      setRoomName(editingRoom.tenPhong);
      setRoomSeats(editingRoom.soCho);
      setRoomEquipment(editingRoom.thietBi);
      setRoomStatus(editingRoom.trangThai);
      setRoomFreeTime(editingRoom.thoiGianTrong);
    } else {
      setRoomCode(`PH-${String.fromCharCode(65 + rooms.length)}`); // Auto next alphabet PH-D...
      setRoomName("");
      setRoomSeats(15);
      setRoomEquipment(["Máy chiếu", "Micro"]);
      setRoomStatus(RoomStatus.Trong);
      setRoomFreeTime("08:00 - 12:00, 13:30 - 17:30");
    }
    setFormError("");
  }, [editingRoom, rooms]);

  const handleEquipmentChange = (eq: string) => {
    if (roomEquipment.includes(eq)) {
      setRoomEquipment(roomEquipment.filter((item) => item !== eq));
    } else {
      setRoomEquipment([...roomEquipment, eq]);
    }
  };

  const handleRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    // Validations: Tên phòng is required
    if (!roomName.trim()) {
      setFormError("Tên phòng không được phép để trống.");
      return;
    }

    // Validations: Số chỗ must be greater than 0
    if (roomSeats <= 0) {
      setFormError("Số chỗ ngồi trong phòng họp phải lớn hơn 0.");
      return;
    }

    const payload: Room = {
      id: roomCode.trim().toUpperCase(),
      tenPhong: roomName.trim(),
      soCho: roomSeats,
      thietBi: roomEquipment,
      trangThai: roomStatus,
      thoiGianTrong: roomFreeTime,
    };

    if (editingRoom) {
      onUpdateRoom(payload);
      setEditingRoom(null);
      onShowToast("Cập nhật phòng họp thành công", "success");
      setActiveTab("danh-sach-phong-hop");
    } else {
      // Check duplicate code
      if (rooms.some((r) => r.id === payload.id)) {
        setFormError("Mã phòng họp đã tồn tại trong hệ thống.");
        return;
      }
      onAddRoom(payload);
      onShowToast("Thêm phòng họp mới thành công", "success");
      setActiveTab("danh-sach-phong-hop");
    }
  };

  // Equipment icon helper
  const renderEquipmentBadge = (eq: string) => {
    switch (eq) {
      case "Máy chiếu":
        return <span key={eq} className="inline-flex items-center space-x-1 px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] border border-slate-200"><Tv className="w-3 h-3 text-slate-500" /> <span>{eq}</span></span>;
      case "Camera":
        return <span key={eq} className="inline-flex items-center space-x-1 px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] border border-slate-200"><Camera className="w-3 h-3 text-slate-500" /> <span>{eq}</span></span>;
      case "Micro":
        return <span key={eq} className="inline-flex items-center space-x-1 px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] border border-slate-200"><Mic className="w-3 h-3 text-slate-500" /> <span>{eq}</span></span>;
      default:
        return <span key={eq} className="inline-flex items-center space-x-1 px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] border border-slate-200"><span>{eq}</span></span>;
    }
  };

  const getFilteredHistory = () => {
    return usageHistory.filter((h) => {
      if (filterRoomId !== "all" && h.tenPhong !== rooms.find(r => r.id === filterRoomId)?.tenPhong) return false;
      if (filterTimeLimit !== "all") {
        const start = new Date(h.thoiGianBatDau);
        const now = new Date("2026-06-24T07:51:14");
        const diff = Math.abs(now.getTime() - start.getTime());
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        if (filterTimeLimit === "3days" && days > 3) return false;
        if (filterTimeLimit === "7days" && days > 7) return false;
      }
      if (filterHistoryDate) {
        const hDate = h.thoiGianBatDau.split("T")[0]; // "YYYY-MM-DD"
        if (hDate !== filterHistoryDate) return false;
      }
      return true;
    });
  };

  const filteredHistory = getFilteredHistory();

  return (
    <div id="quanly-dashboard-root" className="space-y-6">
      
      {/* 1. TỔNG QUAN TAB */}
      {activeTab === "tong-quan" && (
        <div className="space-y-6" id="panel-quanly-tongquan">
          {/* Quick info grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase">Tổng số phòng họp</p>
                <h4 className="text-2xl font-extrabold text-slate-900 mt-1">{rooms.length}</h4>
                <p className="text-[10px] text-slate-400 mt-1">Đầy đủ các kích cỡ phòng</p>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <DoorOpen className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase">Tổng số giờ họp tích lũy</p>
                <h4 className="text-2xl font-extrabold text-blue-600 mt-1">
                  {usageHistory.reduce((acc, h) => acc + h.tongGio, 0).toFixed(1)} giờ
                </h4>
                <p className="text-[10px] text-emerald-600 font-medium mt-1">Hiệu suất tăng trưởng 12%</p>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <History className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase">Trạng thái bảo trì</p>
                <h4 className="text-2xl font-extrabold text-rose-600 mt-1">
                  {rooms.filter((r) => r.trangThai === RoomStatus.BaoTri).length} phòng
                </h4>
                <p className="text-[10px] text-rose-500 font-semibold mt-1">Đang được sửa chữa thiết bị</p>
              </div>
              <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                <Wrench className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Graphical summary layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Rooms utilization widget */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h4 className="font-bold text-sm text-slate-800 mb-3 flex items-center space-x-1.5">
                <Activity className="w-4 h-4 text-blue-600" />
                <span>Hiệu suất phân bổ phòng</span>
              </h4>
              <div className="space-y-3 mt-4 text-xs">
                {rooms.map((room) => {
                  const hours = usageHistory.filter(h => h.tenPhong === room.tenPhong).reduce((acc, h) => acc + h.tongGio, 0);
                  const maxPossibleHours = 40.0; // Assume 40h standard
                  const pct = Math.min(100, Math.round((hours / maxPossibleHours) * 100));
                  return (
                    <div key={room.id} className="space-y-1">
                      <div className="flex justify-between font-semibold text-slate-700">
                        <span>{room.tenPhong}</span>
                        <span>{pct}% ({hours.toFixed(1)}h/40h)</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick action shortcuts */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-800 mb-1">Cổng điều khiển thiết bị phòng họp</h4>
                <p className="text-[11px] text-slate-400">Xem xét và bổ sung phòng họp mới vào hạ tầng đặt lịch họp của toàn công ty.</p>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                <button
                  id="btn-shortcut-add-room"
                  onClick={() => {
                    setEditingRoom(null);
                    setActiveTab("them-phong-hop");
                  }}
                  className="p-3.5 bg-slate-55 hover:bg-slate-100 border border-slate-200 rounded-xl text-left text-xs transition-colors"
                >
                  <PlusCircle className="w-5 h-5 text-blue-600 mb-1.5" />
                  <span className="font-bold text-slate-800 block">Thêm phòng mới</span>
                  <span className="text-[10px] text-slate-400">Cấu hình tên và số ghế</span>
                </button>

                <button
                  id="btn-shortcut-view-history"
                  onClick={() => setActiveTab("lich-su-su-dung")}
                  className="p-3.5 bg-slate-55 hover:bg-slate-100 border border-slate-200 rounded-xl text-left text-xs transition-colors"
                >
                  <FileSpreadsheet className="w-5 h-5 text-blue-600 mb-1.5" />
                  <span className="font-bold text-slate-800 block">Xem báo cáo</span>
                  <span className="text-[10px] text-slate-400">Lịch sử dùng phòng họp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. DANH SÁCH PHÒNG HỌP TAB */}
      {activeTab === "danh-sach-phong-hop" && (
        <div className="space-y-5" id="panel-danh-sach-phong-hop">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h4 className="font-bold text-sm text-slate-800">Danh sách các phòng họp hiện có</h4>
              <button
                id="btn-add-room-trigger"
                onClick={() => {
                  setEditingRoom(null);
                  setActiveTab("them-phong-hop");
                }}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm phòng họp mới</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase bg-slate-50">
                    <th className="px-5 py-3">Mã phòng</th>
                    <th className="px-5 py-3">Tên phòng</th>
                    <th className="px-5 py-3">Số chỗ ngồi</th>
                    <th className="px-5 py-3">Thiết bị có sẵn</th>
                    <th className="px-5 py-3">Trạng thái</th>
                    <th className="px-5 py-3">Thời gian trống</th>
                    <th className="px-5 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {rooms.map((room) => (
                    <tr key={room.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 font-mono font-bold text-blue-600">{room.id}</td>
                      <td className="px-5 py-4 font-semibold text-slate-900">{room.tenPhong}</td>
                      <td className="px-5 py-4 font-medium">{room.soCho} chỗ ngồi</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1">
                          {room.thietBi.map((eq) => renderEquipmentBadge(eq))}
                          {room.thietBi.length === 0 && <span className="text-slate-400 italic">Không có</span>}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          room.trangThai === RoomStatus.Trong
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : room.trangThai === RoomStatus.DangSuDung
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}>
                          {room.trangThai}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[11px] text-slate-500 max-w-[150px] truncate" title={room.thoiGianTrong}>
                        {room.thoiGianTrong}
                      </td>
                      <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          id={`btn-edit-room-${room.id}`}
                          onClick={() => {
                            setEditingRoom(room);
                            setActiveTab("them-phong-hop");
                          }}
                          className="p-1 text-slate-500 hover:bg-slate-100 rounded"
                          title="Sửa phòng"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          id={`btn-delete-room-${room.id}`}
                          onClick={() => {
                            const hasFutureBookings = meetings.some((m) => {
                              if (m.phongHopId !== room.id) return false;
                              if (m.trangThai === MeetingStatus.DaHuy) return false;
                              return new Date(m.thoiGianBatDau) >= new Date();
                            });

                            if (hasFutureBookings) {
                              onShowToast("Không thể xóa phòng vì vẫn còn lịch họp.", "error");
                              return;
                            }

                            if (confirm(`Bạn chắc chắn muốn xóa ${room.tenPhong}?`)) {
                              onDeleteRoom(room.id);
                              onShowToast("Xóa phòng họp thành công", "success");
                            }
                          }}
                          className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                          title="Xóa phòng"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. THÊM / SỬA PHÒNG HỌP TAB */}
      {activeTab === "them-phong-hop" && (
        <div className="space-y-5" id="panel-them-phong-hop">
          <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-xl mx-auto shadow-sm">
            <h4 id="form-room-title" className="font-bold text-base text-slate-800 border-b border-slate-100 pb-3 flex items-center space-x-2">
              <DoorOpen className="w-5 h-5 text-blue-600" />
              <span>{editingRoom ? "Sửa thông tin phòng họp" : "Thêm phòng họp mới"}</span>
            </h4>

            <form onSubmit={handleRoomSubmit} className="space-y-4.5 mt-4 text-xs">
              {formError && (
                <div id="form-room-error" className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex items-center space-x-2">
                  <AlertTriangle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
                  <span className="font-semibold">{formError}</span>
                </div>
              )}

              {/* Grid: Mã phòng & Tên phòng */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Mã phòng họp <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-room-code"
                    type="text"
                    disabled={!!editingRoom}
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value)}
                    placeholder="Ví dụ: PH-D"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed uppercase font-mono transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Tên phòng họp <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-room-name"
                    type="text"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="Ví dụ: Phòng họp Alpha"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs transition-colors"
                  />
                </div>
              </div>

              {/* Grid: Số chỗ & Trạng thái */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Số chỗ ngồi <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-room-seats"
                    type="number"
                    min={1}
                    value={roomSeats}
                    onChange={(e) => setRoomSeats(parseInt(e.target.value) || 0)}
                    placeholder="Số lượng ghế"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">Trạng thái hiện tại</label>
                  <select
                    id="input-room-status"
                    value={roomStatus}
                    onChange={(e) => setRoomStatus(e.target.value as RoomStatus)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs transition-colors"
                  >
                    <option value={RoomStatus.Trong}>Còn Trống</option>
                    <option value={RoomStatus.DangSuDung}>Đang sử dụng</option>
                    <option value={RoomStatus.BaoTri}>Bảo trì / Sửa chữa</option>
                  </select>
                </div>
              </div>

              {/* Checkboxes: Thiết bị */}
              <div>
                <label className="block font-semibold text-slate-700 mb-2">Trang thiết bị phòng họp</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {["Máy chiếu", "Camera", "Micro", "Bảng trắng"].map((eq) => (
                    <label key={eq} className="flex items-center space-x-2 bg-slate-50 border border-slate-100 px-3 py-2 rounded-lg cursor-pointer hover:bg-slate-100/50 transition-colors">
                      <input
                        type="checkbox"
                        checked={roomEquipment.includes(eq)}
                        onChange={() => handleEquipmentChange(eq)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                      <span>{eq}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Khung giờ trống */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Khung giờ hoạt động / Trống</label>
                <input
                  id="input-room-free-time"
                  type="text"
                  value={roomFreeTime}
                  onChange={(e) => setRoomFreeTime(e.target.value)}
                  placeholder="Ví dụ: 08:00 - 12:00, 14:00 - 18:00"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs transition-colors"
                />
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-3">
                <button
                  id="btn-cancel-room-form"
                  type="button"
                  onClick={() => {
                    setEditingRoom(null);
                    setActiveTab("danh-sach-phong-hop");
                  }}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  id="btn-submit-room-form"
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  Lưu thông tin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. LỊCH SỬ SỬ DỤNG PHÒNG TAB */}
      {activeTab === "lich-su-su-dung" && (
        <div className="space-y-5" id="panel-lich-su-su-dung">
          {/* History Filters */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex items-center space-x-2 text-blue-600 font-semibold text-sm">
              <Filter className="w-4.5 h-4.5" />
              <span>Lọc lịch sử sử dụng phòng họp</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <select
                id="filter-history-room"
                value={filterRoomId}
                onChange={(e) => setFilterRoomId(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs"
              >
                <option value="all">Tất cả các phòng</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{r.tenPhong}</option>
                ))}
              </select>

              <select
                id="filter-history-time"
                value={filterTimeLimit}
                onChange={(e) => setFilterTimeLimit(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs"
              >
                <option value="all">Tất cả thời gian</option>
                <option value="3days">3 ngày gần nhất</option>
                <option value="7days">7 ngày gần nhất</option>
              </select>

              <input
                id="filter-history-date"
                type="date"
                value={filterHistoryDate}
                onChange={(e) => setFilterHistoryDate(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs focus:ring-1 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
                title="Chọn ngày cụ thể để lọc"
              />

              {filterHistoryDate && (
                <button
                  id="btn-clear-history-date"
                  type="button"
                  onClick={() => setFilterHistoryDate("")}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                >
                  Xóa lọc ngày
                </button>
              )}
            </div>
          </div>

          {/* Table history list */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table id="table-history" className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase bg-slate-50">
                    <th className="px-5 py-3">Tên phòng họp</th>
                    <th className="px-5 py-3">Tên cuộc họp</th>
                    <th className="px-5 py-3">Người tổ chức</th>
                    <th className="px-5 py-3">Thời gian bắt đầu</th>
                    <th className="px-5 py-3">Thời gian kết thúc</th>
                    <th className="px-5 py-3">Tổng số giờ dùng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredHistory.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center p-8 text-slate-400">
                        Không tìm thấy dữ liệu lịch sử nào khớp.
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map((h) => (
                      <tr key={h.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-4 font-semibold text-slate-900">{h.tenPhong}</td>
                        <td className="px-5 py-4">{h.tenCuocHop}</td>
                        <td className="px-5 py-4 font-medium text-slate-600">{h.nguoiToChuc}</td>
                        <td className="px-5 py-4 font-mono">{h.thoiGianBatDau.replace("T", " ")}</td>
                        <td className="px-5 py-4 font-mono">{h.thoiGianKetThuc.replace("T", " ")}</td>
                        <td className="px-5 py-4 font-bold text-blue-600 font-mono">{h.tongGio.toFixed(1)} giờ</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. TRẠNG THÁI PHÒNG TAB */}
      {activeTab === "trang-thai-phong" && (
        <div className="space-y-5" id="panel-trang-thai-phong">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {rooms.map((room) => (
              <div key={room.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
                {/* Visual Header */}
                <div className={`p-4 text-white flex justify-between items-center ${
                  room.trangThai === RoomStatus.Trong
                    ? "bg-emerald-600"
                    : room.trangThai === RoomStatus.DangSuDung
                    ? "bg-amber-500"
                    : "bg-rose-500"
                }`}>
                  <div>
                    <span className="font-mono text-[10px] bg-black/10 px-1.5 py-0.5 rounded font-bold uppercase">{room.id}</span>
                    <h5 className="font-bold text-sm mt-1">{room.tenPhong}</h5>
                  </div>
                  <span>
                    {room.trangThai === RoomStatus.Trong && <CheckCircle className="w-5 h-5" />}
                    {room.trangThai === RoomStatus.DangSuDung && <Clock className="w-5 h-5 animate-pulse" />}
                    {room.trangThai === RoomStatus.BaoTri && <Wrench className="w-5 h-5" />}
                  </span>
                </div>

                {/* Body details */}
                <div className="p-5 text-xs text-slate-700 space-y-3.5 flex-1">
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-400">Số chỗ ngồi:</span>
                    <span className="font-bold">{room.soCho} ghế</span>
                  </div>

                  <div className="border-b border-slate-100 pb-2">
                    <span className="text-slate-400 block mb-1">Thiết bị khả dụng:</span>
                    <div className="flex flex-wrap gap-1">
                      {room.thietBi.map((eq) => (
                        <span key={eq} className="px-1.5 py-0.5 bg-slate-50 text-slate-600 border border-slate-200 rounded text-[9px]">
                          {eq}
                        </span>
                      ))}
                      {room.thietBi.length === 0 && <span className="text-slate-400 italic">Không có thiết bị</span>}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1">Khung giờ hoạt động tiếp theo:</span>
                    <p className="font-semibold text-slate-800 font-mono text-[11px]">
                      {room.thoiGianTrong}
                    </p>
                  </div>
                </div>

                {/* Footer action */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
                  <button
                    id={`btn-status-action-${room.id}`}
                    onClick={() => {
                      setEditingRoom(room);
                      setActiveTab("them-phong-hop");
                    }}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                  >
                    Cập nhật trạng thái phòng này
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
