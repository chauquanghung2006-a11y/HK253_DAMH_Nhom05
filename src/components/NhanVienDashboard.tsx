/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Room, Meeting, Role, MeetingStatus, ParticipationStatus, RoomStatus, User as UserType } from "../types";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Plus,
  Filter,
  Search,
  Eye,
  Check,
  X,
  FileText,
  AlertCircle,
  Edit2,
  Trash2,
  ListFilter
} from "lucide-react";

interface NhanVienDashboardProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  rooms: Room[];
  meetings: Meeting[];
  onCreateMeeting: (newMeeting: Omit<Meeting, "id" | "nguoiToChuc" | "nguoiToChucId" | "trangThai" | "trangThaiCuaToi">) => { success: boolean; message: string };
  onUpdateMeeting: (updatedMeeting: Meeting) => void;
  onCancelMeeting: (meetingId: string) => void;
  onAcceptMeeting: (meetingId: string) => void;
  onRejectMeeting: (meetingId: string) => void;
  onViewMeetingDetails: (meeting: Meeting) => void;
  currentUserId: string;
  currentUserName: string;
  currentUserEmail: string;
  editingMeeting: Meeting | null;
  setEditingMeeting: (meeting: Meeting | null) => void;
  users?: UserType[];
  onShowToast?: (msg: string, type: "success" | "error" | "info" | "warning") => void;
}

export default function NhanVienDashboard({
  activeTab,
  setActiveTab,
  rooms,
  meetings,
  onCreateMeeting,
  onUpdateMeeting,
  onCancelMeeting,
  onAcceptMeeting,
  onRejectMeeting,
  onViewMeetingDetails,
  currentUserId,
  currentUserName,
  currentUserEmail,
  editingMeeting,
  setEditingMeeting,
  users = [],
  onShowToast,
}: NhanVienDashboardProps) {
  // Filters for Personal Meetings
  const [filterTime, setFilterTime] = useState<"all" | "ngay" | "tuan" | "thang">("all");
  const [filterRoom, setFilterRoom] = useState<string>("all");
  const [filterOrganizer, setFilterOrganizer] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSpecificDate, setFilterSpecificDate] = useState<string>("");

  // Form states for creating/editing meeting
  const [formTieuDe, setFormTieuDe] = useState("");
  const [formPhongHopId, setFormPhongHopId] = useState("");
  const [formThoiGianBatDau, setFormThoiGianBatDau] = useState("");
  const [formThoiGianKetThuc, setFormThoiGianKetThuc] = useState("");
  const [formParticipantEmail, setFormParticipantEmail] = useState("");
  const [formParticipants, setFormParticipants] = useState<string[]>([]);
  const [formNoiDung, setFormNoiDung] = useState("");
  const [formError, setFormError] = useState("");
  const [simultaneousCollision, setSimultaneousCollision] = useState(false);
  const [meetingToCancel, setMeetingToCancel] = useState<Meeting | null>(null);

  // Pre-fill form if editing
  useEffect(() => {
    if (editingMeeting) {
      setFormTieuDe(editingMeeting.tieuDe);
      setFormPhongHopId(editingMeeting.phongHopId);
      setFormThoiGianBatDau(editingMeeting.thoiGianBatDau);
      setFormThoiGianKetThuc(editingMeeting.thoiGianKetThuc);
      setFormParticipants(editingMeeting.nguoiThamGia);
      setFormNoiDung(editingMeeting.noiDung);
    } else {
      setFormTieuDe("");
      setFormPhongHopId("");
      setFormThoiGianBatDau("");
      setFormThoiGianKetThuc("");
      setFormParticipants(["minhhong@domain.com", "ductung@domain.com"]);
      setFormNoiDung("");
    }
    setFormError("");
    setSimultaneousCollision(false);
  }, [editingMeeting, rooms]);

  const getAvailableRoomsForForm = () => {
    if (!formThoiGianBatDau || !formThoiGianKetThuc) return [];
    const start = new Date(formThoiGianBatDau);
    const end = new Date(formThoiGianKetThuc);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) return [];

    return rooms.filter((r) => {
      if (r.trangThai === RoomStatus.BaoTri) return false;

      const hasOverlap = meetings.some((m) => {
        if (m.trangThai === MeetingStatus.DaHuy) return false;
        if (editingMeeting && m.id === editingMeeting.id) return false;
        if (m.phongHopId !== r.id) return false;

        const mStart = new Date(m.thoiGianBatDau);
        const mEnd = new Date(m.thoiGianKetThuc);
        return start < mEnd && mStart < end;
      });

      return !hasOverlap;
    });
  };

  // Dynamically set formPhongHopId when times change to ensure valid available room is pre-selected
  useEffect(() => {
    const avail = getAvailableRoomsForForm();
    if (avail.length > 0) {
      if (formPhongHopId && avail.some(r => r.id === formPhongHopId)) {
        // keep current selection
      } else if (editingMeeting && avail.some(r => r.id === editingMeeting.phongHopId)) {
        setFormPhongHopId(editingMeeting.phongHopId);
      } else {
        setFormPhongHopId(avail[0].id);
      }
    } else {
      setFormPhongHopId("");
    }
  }, [formThoiGianBatDau, formThoiGianKetThuc, rooms, meetings, editingMeeting]);

  const handleAddParticipant = () => {
    if (!formParticipantEmail.trim()) return;
    if (!formParticipantEmail.includes("@")) {
      setFormError("Email người tham gia không hợp lệ.");
      return;
    }
    if (formParticipants.includes(formParticipantEmail.trim())) {
      setFormParticipantEmail("");
      return;
    }
    setFormParticipants([...formParticipants, formParticipantEmail.trim()]);
    setFormParticipantEmail("");
    setFormError("");
  };

  const handleRemoveParticipant = (email: string) => {
    setFormParticipants(formParticipants.filter((e) => e !== email));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    // 1. Validations: required fields
    if (!formTieuDe.trim()) {
      setFormError("Tiêu đề cuộc họp không được để trống.");
      return;
    }
    if (formTieuDe.length > 200) {
      setFormError("Tiêu đề cuộc họp tối đa 200 ký tự.");
      return;
    }
    if (!formThoiGianBatDau || !formThoiGianKetThuc) {
      setFormError("Vui lòng nhập đầy đủ thời gian bắt đầu và kết thúc.");
      return;
    }

    const start = new Date(formThoiGianBatDau);
    const end = new Date(formThoiGianKetThuc);
    const now = new Date();

    // 2. Must not be in the past
    if (start < now) {
      setFormError("Thời gian bắt đầu không được ở trong quá khứ.");
      return;
    }

    // 3. End time greater than start time
    if (end <= start) {
      setFormError("Thời gian kết thúc phải lớn hơn thời gian bắt đầu.");
      return;
    }

    // Exclude ended meetings from edits
    if (editingMeeting && new Date(editingMeeting.thoiGianKetThuc) < now) {
      setFormError("Không thể chỉnh sửa cuộc họp đã kết thúc.");
      return;
    }

    // AC03: Simulate simultaneous booking collision
    if (simultaneousCollision) {
      setFormError("Phòng họp vừa được người khác đặt. Vui lòng chọn phòng khác.");
      return;
    }

    // AC05: Check if any rooms are available
    const availRooms = getAvailableRoomsForForm();
    if (availRooms.length === 0) {
      setFormError("Không có phòng họp trống trong khung giờ này.");
      return;
    }

    // Verify room selection
    if (!formPhongHopId) {
      setFormError("Vui lòng chọn phòng họp.");
      return;
    }

    // AC04: Check if participants have other meetings at the same time
    const busyParticipant = formParticipants.find((email) => {
      return meetings.some((m) => {
        if (m.trangThai === MeetingStatus.DaHuy) return false;
        if (editingMeeting && m.id === editingMeeting.id) return false;

        const mStart = new Date(m.thoiGianBatDau);
        const mEnd = new Date(m.thoiGianKetThuc);
        const overlap = start < mEnd && mStart < end;
        if (!overlap) return false;

        const isPart = m.nguoiThamGia.some(
          (e) => e.toLowerCase().trim() === email.toLowerCase().trim()
        );
        const isOrg = m.nguoiToChucId === email || m.nguoiToChuc.toLowerCase().trim() === email.toLowerCase().trim();
        return isPart || isOrg;
      });
    });

    if (busyParticipant) {
      const busyUserObj = users?.find((u) => u.email.toLowerCase() === busyParticipant.toLowerCase());
      const busyName = busyUserObj ? busyUserObj.hoTen : busyParticipant;
      setFormError(`Người tham gia ${busyName} đã có lịch bận trong khung giờ này.`);
      return;
    }

    // Double booking room overlap verification (safety fallback)
    const hasOverlap = meetings.some((m) => {
      if (m.trangThai === MeetingStatus.DaHuy) return false;
      if (editingMeeting && m.id === editingMeeting.id) return false;
      if (m.phongHopId !== formPhongHopId) return false;

      const mStart = new Date(m.thoiGianBatDau);
      const mEnd = new Date(m.thoiGianKetThuc);
      return start < mEnd && mStart < end;
    });

    if (hasOverlap) {
      setFormError("Phòng họp đã được đặt trong thời gian này.");
      return;
    }

    if (editingMeeting) {
      // Perform update
      const updated: Meeting = {
        ...editingMeeting,
        tieuDe: formTieuDe.trim(),
        phongHopId: formPhongHopId,
        tenPhongHop: rooms.find((r) => r.id === formPhongHopId)?.tenPhong || "Phòng họp",
        thoiGianBatDau: formThoiGianBatDau,
        thoiGianKetThuc: formThoiGianKetThuc,
        nguoiThamGia: formParticipants,
        noiDung: formNoiDung.trim(),
      };
      onUpdateMeeting(updated);
      setEditingMeeting(null);
      setActiveTab("lich-hop-ca-nhan");
    } else {
      // Perform create
      const res = onCreateMeeting({
        tieuDe: formTieuDe.trim(),
        phongHopId: formPhongHopId,
        tenPhongHop: rooms.find((r) => r.id === formPhongHopId)?.tenPhong || "Phòng họp",
        thoiGianBatDau: formThoiGianBatDau,
        thoiGianKetThuc: formThoiGianKetThuc,
        nguoiThamGia: formParticipants,
        noiDung: formNoiDung.trim(),
      });

      if (res.success) {
        setActiveTab("lich-hop-ca-nhan");
      } else {
        setFormError(res.message);
      }
    }
  };

  // Format Helper for meeting times
  const formatDateTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const min = String(d.getMinutes()).padStart(2, "0");
      const hrs = String(d.getHours()).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const mth = String(d.getMonth() + 1).padStart(2, "0");
      return `${hrs}:${min} - ${day}/${mth}`;
    } catch {
      return dateStr;
    }
  };

  // Filter Logic
  const getFilteredMeetings = (list: Meeting[]) => {
    return list.filter((m) => {
      // Room Filter
      if (filterRoom !== "all" && m.phongHopId !== filterRoom) return false;

      // Organizer Filter
      if (filterOrganizer !== "all" && m.nguoiToChuc !== filterOrganizer) return false;

      // Status Filter
      if (filterStatus !== "all" && m.trangThai !== filterStatus) return false;

      // Specific Date Filter
      if (filterSpecificDate) {
        const mDateStr = m.thoiGianBatDau.split("T")[0]; // "YYYY-MM-DD"
        if (mDateStr !== filterSpecificDate) return false;
      }

      // Time Filter (all, ngay, tuan, thang)
      if (filterTime !== "all") {
        const mDate = new Date(m.thoiGianBatDau);
        const refDate = new Date("2026-06-24T07:51:14"); // System date
        
        const diffTime = Math.abs(mDate.getTime() - refDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (filterTime === "ngay" && diffDays > 1) return false;
        if (filterTime === "tuan" && diffDays > 7) return false;
        if (filterTime === "thang" && diffDays > 30) return false;
      }

      return true;
    });
  };

  // Splitted listings
  // Only display meetings belonging to the current user (is organizer OR is participant, and not cancelled)
  const personalMeetings = meetings.filter((m) => {
    if (m.trangThai === MeetingStatus.DaHuy) return false;

    const isOrganizer = m.nguoiToChucId === currentUserId || m.nguoiToChuc.toLowerCase().trim() === currentUserName.toLowerCase().trim();
    if (isOrganizer) return true;

    const isParticipant = m.nguoiThamGia.some(
      (email) => email.toLowerCase().trim() === currentUserEmail.toLowerCase().trim()
    );
    return isParticipant;
  });

  const filteredPersonal = getFilteredMeetings(personalMeetings);
  const organizedMeetings = meetings.filter((m) => m.nguoiToChucId === currentUserId);

  return (
    <div id="nhanvien-dashboard-root" className="space-y-6">
      
      {/* 1. TỔNG QUAN TAB */}
      {activeTab === "tong-quan" && (
        <div className="space-y-6" id="panel-tong-quan">
          {/* Welcome Intro */}
          <div className="bg-gradient-to-r from-blue-800 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
            <h3 className="text-xl font-bold">Chào mừng trở lại, {currentUserName}!</h3>
            <p className="text-xs text-blue-100 mt-1 max-w-xl">
              Hôm nay là ngày 24/06/2026. Bạn có {meetings.filter(m => m.trangThai !== MeetingStatus.DaHuy).length} cuộc họp đang hoạt động trong hệ thống. Hãy kiểm tra các lịch họp và chuẩn bị thiết bị thật tốt.
            </p>
            <div className="flex space-x-3 mt-4">
              <button
                id="btn-overview-create-meeting"
                onClick={() => {
                  setEditingMeeting(null);
                  setActiveTab("tao-lich-hop");
                }}
                className="px-4 py-2 bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold rounded-xl shadow-md transition-colors flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Đặt lịch họp mới</span>
              </button>
              <button
                id="btn-overview-view-schedule"
                onClick={() => setActiveTab("lich-hop-ca-nhan")}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-700/80 border border-blue-500/50 text-blue-100 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Xem lịch họp cá nhân
              </button>
            </div>
          </div>

          {/* Metric cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
              <p className="text-xs text-slate-400 font-medium uppercase">Cuộc họp tham gia</p>
              <h4 className="text-2xl font-extrabold text-slate-900 mt-1">{meetings.length}</h4>
              <span className="text-[10px] text-emerald-600 font-medium">Hệ thống đồng bộ</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
              <p className="text-xs text-slate-400 font-medium uppercase">Cuộc họp bạn tổ chức</p>
              <h4 className="text-2xl font-extrabold text-blue-600 mt-1">{organizedMeetings.length}</h4>
              <span className="text-[10px] text-blue-500 font-medium">Được quyền chỉnh sửa</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
              <p className="text-xs text-slate-400 font-medium uppercase">Đã xác nhận</p>
              <h4 className="text-2xl font-extrabold text-emerald-600 mt-1">
                {meetings.filter((m) => m.trangThaiCuaToi === ParticipationStatus.XacNhan).length}
              </h4>
              <span className="text-[10px] text-emerald-500 font-medium">Cam kết tham dự</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
              <p className="text-xs text-slate-400 font-medium uppercase">Chờ phản hồi</p>
              <h4 className="text-2xl font-extrabold text-amber-600 mt-1">
                {meetings.filter((m) => m.trangThaiCuaToi === ParticipationStatus.ChuaTraLoi).length}
              </h4>
              <span className="text-[10px] text-amber-500 font-medium">Vui lòng phản hồi sớm</span>
            </div>
          </div>

          {/* Quick Rooms Availability */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
            <h4 className="font-bold text-sm text-slate-800 mb-3">Tình trạng nhanh các phòng họp</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {rooms.map((room) => (
                <div key={room.id} className="p-4 bg-slate-50 border border-slate-100 rounded-lg flex justify-between items-center">
                  <div>
                    <span className="font-bold text-xs text-slate-800">{room.tenPhong}</span>
                    <p className="text-[10px] text-slate-400">Sức chứa: {room.soCho} người</p>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                    room.trangThai === "Trống"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : room.trangThai === "Đang sử dụng"
                      ? "bg-amber-50 text-amber-700 border border-amber-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                  }`}>
                    {room.trangThai}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. LỊCH HỌP CÁ NHÂN TAB */}
      {activeTab === "lich-hop-ca-nhan" && (
        <div className="space-y-5" id="panel-lich-hop-ca-nhan">
          
          {/* Filters Area */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 text-blue-600 font-semibold text-sm border-b border-slate-100 pb-2">
              <Filter className="w-4 h-4" />
              <span>Bộ lọc tìm kiếm lịch họp</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {/* Filter Time */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Thời gian</label>
                <select
                  id="filter-time"
                  value={filterTime}
                  onChange={(e) => setFilterTime(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs"
                >
                  <option value="all">Tất cả thời gian</option>
                  <option value="ngay">Hôm nay / Trong ngày</option>
                  <option value="tuan">Trong tuần này</option>
                  <option value="thang">Trong tháng này</option>
                </select>
              </div>

              {/* Filter Room */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phòng họp</label>
                <select
                  id="filter-room"
                  value={filterRoom}
                  onChange={(e) => setFilterRoom(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs"
                >
                  <option value="all">Tất cả các phòng</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>{r.tenPhong}</option>
                  ))}
                </select>
              </div>

              {/* Filter Organizer */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Người tổ chức</label>
                <select
                  id="filter-organizer"
                  value={filterOrganizer}
                  onChange={(e) => setFilterOrganizer(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs"
                >
                  <option value="all">Tất cả người tổ chức</option>
                  <option value="Nguyễn Văn A">Nguyễn Văn A</option>
                  <option value="Trần Thị B">Trần Thị B</option>
                  <option value="Phạm Minh H">Phạm Minh H</option>
                </select>
              </div>

              {/* Filter Status */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Trạng thái cuộc họp</label>
                <select
                  id="filter-status"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value={MeetingStatus.SapDienRa}>Sắp diễn ra</option>
                  <option value={MeetingStatus.DaXacNhan}>Đã xác nhận</option>
                  <option value={MeetingStatus.DaHuy}>Đã hủy</option>
                </select>
              </div>

              {/* Filter Date */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Ngày họp cụ thể</label>
                <div className="relative flex items-center">
                  <input
                    id="filter-date-picker"
                    type="date"
                    value={filterSpecificDate}
                    onChange={(e) => setFilterSpecificDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs outline-none"
                    title="Chọn một ngày họp cụ thể"
                  />
                  {filterSpecificDate && (
                    <button
                      id="btn-clear-filter-date"
                      type="button"
                      onClick={() => setFilterSpecificDate("")}
                      className="absolute right-2 text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
                      title="Xóa lọc ngày"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Table Meeting list */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h4 className="font-bold text-sm text-slate-800">Danh sách cuộc họp liên quan ({filteredPersonal.length})</h4>
              <button
                id="btn-add-meeting"
                onClick={() => {
                  setEditingMeeting(null);
                  setActiveTab("tao-lich-hop");
                }}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tạo lịch họp mới</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table id="table-meetings" className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase bg-slate-50">
                    <th className="px-5 py-3">Tên cuộc họp</th>
                    <th className="px-5 py-3">Thời gian</th>
                    <th className="px-5 py-3">Phòng họp</th>
                    <th className="px-5 py-3">Người tổ chức</th>
                    <th className="px-5 py-3">Trạng thái</th>
                    <th className="px-5 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {filteredPersonal.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center p-8 text-slate-400">
                        Không tìm thấy lịch họp nào khớp với bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    filteredPersonal.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-4 font-semibold text-slate-900 max-w-[200px] truncate" title={m.tieuDe}>
                          {m.tieuDe}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-800">{formatDateTime(m.thoiGianBatDau)}</span>
                            <span className="text-[10px] text-slate-400">đến {formatDateTime(m.thoiGianKetThuc)}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded-md font-medium text-[11px]">
                            {m.tenPhongHop}
                          </span>
                        </td>
                        <td className="px-5 py-4 font-medium text-slate-600">
                          {m.nguoiToChuc}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            m.trangThai === MeetingStatus.SapDienRa
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : m.trangThai === MeetingStatus.DaXacNhan
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}>
                            {m.trangThai}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                          {/* Accept participation */}
                          {m.trangThai !== MeetingStatus.DaHuy && m.trangThaiCuaToi !== ParticipationStatus.XacNhan && (
                            <button
                              id={`btn-accept-${m.id}`}
                              onClick={() => onAcceptMeeting(m.id)}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                              title="Xác nhận tham gia"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                          {/* Reject participation */}
                          {m.trangThai !== MeetingStatus.DaHuy && m.trangThaiCuaToi !== ParticipationStatus.TuChoi && (
                            <button
                              id={`btn-reject-${m.id}`}
                              onClick={() => onRejectMeeting(m.id)}
                              className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                              title="Từ chối tham gia"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                          {/* View details */}
                          <button
                            id={`btn-view-${m.id}`}
                            onClick={() => onViewMeetingDetails(m)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                            title="Xem chi tiết"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {m.trangThai !== MeetingStatus.DaHuy && (
                            <>
                              <button
                                id={`btn-edit-${m.id}`}
                                onClick={() => {
                                  const now = new Date();
                                  if (new Date(m.thoiGianKetThuc) < now) {
                                    onShowToast?.("Không thể chỉnh sửa cuộc họp đã kết thúc.", "error");
                                    return;
                                  }
                                  const isCreator = m.nguoiToChucId === currentUserId || m.nguoiToChuc.toLowerCase().trim() === currentUserName.toLowerCase().trim();
                                  if (!isCreator) {
                                    onShowToast?.("Bạn không có quyền chỉnh sửa cuộc họp này.", "error");
                                    return;
                                  }
                                  setEditingMeeting(m);
                                  setActiveTab("tao-lich-hop");
                                }}
                                className="p-1 text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                                title="Sửa lịch họp"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                id={`btn-cancel-${m.id}`}
                                onClick={() => {
                                  const now = new Date();
                                  if (new Date(m.thoiGianKetThuc) < now) {
                                    onShowToast?.("Không thể hủy cuộc họp đã kết thúc.", "error");
                                    return;
                                  }
                                  const isCreator = m.nguoiToChucId === currentUserId || m.nguoiToChuc.toLowerCase().trim() === currentUserName.toLowerCase().trim();
                                  if (!isCreator) {
                                    onShowToast?.("Bạn không có quyền hủy cuộc họp này. Chỉ người tổ chức mới được hủy.", "error");
                                    return;
                                  }
                                  setMeetingToCancel(m);
                                }}
                                className="p-1 text-amber-600 hover:bg-amber-50 rounded cursor-pointer"
                                title="Hủy lịch họp"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. TẠO LỊCH HỌP MỚI / SỬA LỊCH HỌP TAB */}
      {activeTab === "tao-lich-hop" && (
        <div className="space-y-5" id="panel-tao-lich-hop">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-2xl mx-auto">
            <h4 id="form-meeting-title" className="font-bold text-base text-slate-800 border-b border-slate-100 pb-3 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span>{editingMeeting ? "Cập nhật cuộc họp" : "Tạo cuộc họp mới"}</span>
            </h4>

            <form onSubmit={handleFormSubmit} className="space-y-4.5 mt-4 text-xs">
              {formError && (
                <div id="form-meeting-error" className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
                  <span className="font-semibold">{formError}</span>
                </div>
              )}

              {/* Tiêu đề */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Tiêu đề cuộc họp <span className="text-rose-500">*</span>
                </label>
                <input
                  id="input-meeting-title"
                  type="text"
                  maxLength={200}
                  value={formTieuDe}
                  onChange={(e) => setFormTieuDe(e.target.value)}
                  placeholder="Nhập tên cuộc họp (tối đa 200 ký tự)"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs transition-colors"
                />
                <p className="text-[10px] text-slate-400 text-right mt-1">{formTieuDe.length}/200 ký tự</p>
              </div>

              {/* Grid 1: Phòng họp & Sức chứa */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Phòng họp <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="input-meeting-room"
                    value={formPhongHopId}
                    onChange={(e) => setFormPhongHopId(e.target.value)}
                    disabled={!formThoiGianBatDau || !formThoiGianKetThuc || getAvailableRoomsForForm().length === 0}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs transition-colors disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                  >
                    {!formThoiGianBatDau || !formThoiGianKetThuc ? (
                      <option value="">Vui lòng chọn thời gian trước</option>
                    ) : getAvailableRoomsForForm().length === 0 ? (
                      <option value="">Không có phòng họp trống trong khung giờ này</option>
                    ) : (
                      <>
                        <option value="">-- Chọn phòng họp trống --</option>
                        {getAvailableRoomsForForm().map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.tenPhong} ({r.soCho} ghế)
                          </option>
                        ))}
                      </>
                    )}
                  </select>

                  <div className="mt-2 flex items-center space-x-2 hidden">
                    <input
                      id="checkbox-simulate-collision"
                      type="checkbox"
                      checked={simultaneousCollision}
                      onChange={(e) => setSimultaneousCollision(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4.5 h-4.5 cursor-pointer"
                    />
                    <label htmlFor="checkbox-simulate-collision" className="text-[10px] font-bold text-slate-500 uppercase cursor-pointer">
                      Giả lập xung đột đặt phòng đồng thời (AC03)
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-400 mb-1.5">Người tổ chức</label>
                  <input
                    type="text"
                    disabled
                    value={editingMeeting ? editingMeeting.nguoiToChuc : currentUserName}
                    className="w-full bg-slate-100 border border-slate-200 text-slate-500 px-3.5 py-2 rounded-xl text-xs cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Grid 2: Thời gian bắt đầu & kết thúc */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Thời gian bắt đầu <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="input-meeting-start"
                      type="datetime-local"
                      value={formThoiGianBatDau}
                      onChange={(e) => setFormThoiGianBatDau(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Thời gian kết thúc <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="input-meeting-end"
                      type="datetime-local"
                      value={formThoiGianKetThuc}
                      onChange={(e) => setFormThoiGianKetThuc(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Tags người tham gia */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Người tham gia</label>
                <div className="flex space-x-2">
                  <input
                    id="input-meeting-participants"
                    type="text"
                    value={formParticipantEmail}
                    onChange={(e) => setFormParticipantEmail(e.target.value)}
                    placeholder="Nhập email người tham gia (ví dụ: test@domain.com)"
                    className="flex-1 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs transition-colors"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddParticipant();
                      }
                    }}
                  />
                  <button
                    id="btn-add-participant-tag"
                    type="button"
                    onClick={handleAddParticipant}
                    className="px-4 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    Thêm
                  </button>
                </div>

                {/* Display tags */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {formParticipants.map((email) => (
                    <span
                      id={`tag-${email}`}
                      key={email}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded-lg text-xs"
                    >
                      <span>{email}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveParticipant(email)}
                        className="text-blue-500 hover:text-blue-800 p-0.5 rounded-full"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {formParticipants.length === 0 && (
                    <span className="text-[11px] text-slate-400 italic">Chưa thêm người tham gia nào.</span>
                  )}
                </div>
              </div>

              {/* Nội dung cuộc họp */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Nội dung cuộc họp</label>
                <textarea
                  id="input-meeting-content"
                  rows={4}
                  value={formNoiDung}
                  onChange={(e) => setFormNoiDung(e.target.value)}
                  placeholder="Nhập nội dung, chương trình cuộc họp, yêu cầu công cụ kỹ thuật..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 px-3.5 py-2 rounded-xl text-xs leading-relaxed transition-colors"
                />
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-3">
                <button
                  id="btn-cancel-form"
                  type="button"
                  onClick={() => {
                    setEditingMeeting(null);
                    setActiveTab("lich-hop-ca-nhan");
                  }}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  id="btn-submit-form"
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  {editingMeeting ? "Cập nhật cuộc họp" : "Xác nhận tạo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. CUỘC HỌP ĐÃ TẠO TAB */}
      {activeTab === "cuoc-hop-da-tao" && (
        <div className="space-y-5" id="panel-cuoc-hop-da-tao">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h4 className="font-bold text-sm text-slate-800">Các cuộc họp do bạn quản lý ({organizedMeetings.length})</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Là người tổ chức, bạn có toàn quyền chỉnh sửa thông tin hoặc hủy cuộc họp bất cứ lúc nào.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase bg-slate-50">
                    <th className="px-5 py-3">Tên cuộc họp</th>
                    <th className="px-5 py-3">Thời gian</th>
                    <th className="px-5 py-3">Phòng họp</th>
                    <th className="px-5 py-3">Thành viên tham dự</th>
                    <th className="px-5 py-3">Trạng thái</th>
                    <th className="px-5 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {organizedMeetings.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center p-8 text-slate-400">
                        Bạn chưa tổ chức cuộc họp nào trong hệ thống.
                      </td>
                    </tr>
                  ) : (
                    organizedMeetings.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-4 font-semibold text-slate-900">
                          {m.tieuDe}
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-medium text-slate-800">{formatDateTime(m.thoiGianBatDau)}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded-md font-medium text-[11px]">
                            {m.tenPhongHop}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-slate-500">
                          {m.nguoiThamGia.length} người
                        </td>
                        <td className="px-5 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            m.trangThai === MeetingStatus.SapDienRa
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : m.trangThai === MeetingStatus.DaXacNhan
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}>
                            {m.trangThai}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            id={`btn-organizer-view-${m.id}`}
                            onClick={() => onViewMeetingDetails(m)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                            title="Xem chi tiết"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {m.trangThai !== MeetingStatus.DaHuy && (
                            <>
                              <button
                                id={`btn-organizer-edit-${m.id}`}
                                onClick={() => {
                                  const now = new Date();
                                  if (new Date(m.thoiGianKetThuc) < now) {
                                    onShowToast?.("Không thể chỉnh sửa cuộc họp đã kết thúc.", "error");
                                    return;
                                  }
                                  const isCreator = m.nguoiToChucId === currentUserId || m.nguoiToChuc.toLowerCase().trim() === currentUserName.toLowerCase().trim();
                                  if (!isCreator) {
                                    onShowToast?.("Bạn không có quyền chỉnh sửa cuộc họp này.", "error");
                                    return;
                                  }
                                  setEditingMeeting(m);
                                  setActiveTab("tao-lich-hop");
                                }}
                                className="p-1 text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                                title="Sửa cuộc họp"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                id={`btn-organizer-cancel-${m.id}`}
                                onClick={() => {
                                  const now = new Date();
                                  if (new Date(m.thoiGianKetThuc) < now) {
                                    onShowToast?.("Không thể hủy cuộc họp đã kết thúc.", "error");
                                    return;
                                  }
                                  const isCreator = m.nguoiToChucId === currentUserId || m.nguoiToChuc.toLowerCase().trim() === currentUserName.toLowerCase().trim();
                                  if (!isCreator) {
                                    onShowToast?.("Bạn không có quyền hủy cuộc họp này. Chỉ người tổ chức mới được hủy.", "error");
                                    return;
                                  }
                                  setMeetingToCancel(m);
                                }}
                                className="p-1 text-amber-600 hover:bg-amber-50 rounded cursor-pointer"
                                title="Hủy cuộc họp"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. TÀI KHOẢN TAB */}
      {activeTab === "tai-khoan" && (
        <div className="space-y-5" id="panel-tai-khoan">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-lg mx-auto">
            <h4 className="font-bold text-sm text-slate-800 border-b border-slate-100 pb-3">
              Thông tin tài khoản cá nhân
            </h4>
            <div className="space-y-4 mt-4 text-xs">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg border border-blue-200">
                  {currentUserName.split(" ").pop()?.[0]}
                </div>
                <div>
                  <h5 className="font-extrabold text-sm text-slate-900">{currentUserName}</h5>
                  <p className="text-slate-400 mt-0.5">{currentUserId}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div>
                  <span className="text-slate-400 block mb-0.5">Địa chỉ email</span>
                  <span className="font-semibold text-slate-800">nhanvien@domain.com</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Vai trò hệ thống</span>
                  <span className="font-semibold text-blue-600">Nhân viên văn phòng</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Ngày tham gia</span>
                  <span className="font-semibold text-slate-800">12/03/2025</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Trạng thái</span>
                  <span className="font-semibold text-emerald-600">Đang hoạt động</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* US05: Confirm cancel meeting dialog */}
      {meetingToCancel && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="modal-cancel-meeting">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            <h4 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              <span>Xác nhận hủy cuộc họp</span>
            </h4>
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              Bạn có chắc chắn muốn hủy cuộc họp <strong>"{meetingToCancel.tieuDe}"</strong> vào ngày <strong>{meetingToCancel.thoiGianBatDau.split("T")[0]}</strong>? Hành động này không thể hoàn tác và các người tham gia sẽ nhận được email thông báo hủy họp.
            </p>
            <div className="flex justify-end space-x-2.5 mt-6">
              <button
                id="btn-cancel-modal-close"
                onClick={() => setMeetingToCancel(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Không, giữ lại
              </button>
              <button
                id="btn-cancel-modal-confirm"
                onClick={() => {
                  onCancelMeeting(meetingToCancel.id);
                  setMeetingToCancel(null);
                  onShowToast?.("Hủy lịch họp thành công và đã gửi thông báo đến người tham gia.", "success");
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-colors shadow-sm cursor-pointer"
              >
                Hủy lịch họp
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
