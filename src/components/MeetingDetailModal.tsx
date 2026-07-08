/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Meeting, MeetingStatus, ParticipationStatus } from "../types";
import { X, Calendar, MapPin, User, Users, FileText, CheckCircle2, AlertTriangle, Edit3, Trash2 } from "lucide-react";

interface MeetingDetailModalProps {
  meeting: Meeting | null;
  onClose: () => void;
  onAccept: (meetingId: string) => void;
  onReject: (meetingId: string) => void;
  onEdit: (meeting: Meeting) => void;
  onCancel: (meetingId: string) => void;
  currentUserId: string;
}

export default function MeetingDetailModal({
  meeting,
  onClose,
  onAccept,
  onReject,
  onEdit,
  onCancel,
  currentUserId,
}: MeetingDetailModalProps) {
  if (!meeting) return null;

  const isOrganizer = meeting.nguoiToChucId === currentUserId;

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const minutes = String(d.getMinutes()).padStart(2, "0");
      const hours = String(d.getHours()).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${hours}:${minutes} - ${day}/${month}/${year}`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="meeting-detail-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-blue-600 text-white flex justify-between items-center shrink-0">
          <div>
            <h3 className="font-bold text-base leading-none" id="modal-meeting-title-header">Chi tiết lịch họp</h3>
            <span className="text-[10px] text-blue-200 mt-1 block">Mã cuộc họp: {meeting.id}</span>
          </div>
          <button
            id="btn-close-meeting-modal"
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 text-blue-100 hover:text-white rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Status Alert Banner */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs text-slate-400">Trạng thái cuộc họp:</p>
              <span id="modal-meeting-status" className={`px-2.5 py-1 text-xs font-semibold rounded-full inline-block mt-1 ${
                meeting.trangThai === MeetingStatus.SapDienRa
                  ? "bg-blue-50 text-blue-700 border border-blue-200"
                  : meeting.trangThai === MeetingStatus.DaXacNhan
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-rose-50 text-rose-700 border border-rose-200"
              }`}>
                {meeting.trangThai}
              </span>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Phản hồi của bạn:</p>
              <span id="modal-my-participation-status" className={`px-2.5 py-1 text-xs font-semibold rounded-full inline-block mt-1 ${
                meeting.trangThaiCuaToi === ParticipationStatus.XacNhan
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : meeting.trangThaiCuaToi === ParticipationStatus.TuChoi
                  ? "bg-rose-50 text-rose-700 border border-rose-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}>
                {meeting.trangThaiCuaToi}
              </span>
            </div>
          </div>

          {/* Meeting title */}
          <div>
            <h2 id="modal-meeting-title" className="text-lg font-bold text-slate-950 leading-tight">
              {meeting.tieuDe}
            </h2>
          </div>

          {/* Meta indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-700">
            <div className="flex items-center space-x-2.5">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 font-medium">THỜI GIAN</p>
                <p className="font-semibold">{formatDate(meeting.thoiGianBatDau)}</p>
                <p className="text-[10px] text-slate-400">đến {formatDate(meeting.thoiGianKetThuc)}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2.5">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 font-medium">PHÒNG HỌP</p>
                <p className="font-semibold">{meeting.tenPhongHop}</p>
                <p className="text-[10px] text-blue-500 font-semibold">{meeting.phongHopId}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2.5">
              <User className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 font-medium">NGƯỜI TỔ CHỨC</p>
                <p className="font-semibold">{meeting.nguoiToChuc}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2.5">
              <Users className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 font-medium">NGƯỜI THAM GIA</p>
                <p className="font-semibold">{meeting.nguoiThamGia.length} thành viên</p>
              </div>
            </div>
          </div>

          {/* Participants tags */}
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Danh sách mời họp</p>
            <div className="flex flex-wrap gap-1.5">
              {meeting.nguoiThamGia.map((email) => (
                <span key={email} className="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200/80 rounded-lg text-slate-600 transition-colors">
                  {email}
                </span>
              ))}
            </div>
          </div>

          {/* Meeting content / agenda */}
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
              <FileText className="w-3.5 h-3.5" />
              <span>Nội dung cuộc họp</span>
            </p>
            <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-700 leading-relaxed whitespace-pre-line">
              {meeting.noiDung || "Không có nội dung mô tả chi tiết."}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 shrink-0">
          <div className="flex flex-col sm:flex-row justify-between gap-3">
            {/* Participant Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                id="btn-modal-accept"
                onClick={() => onAccept(meeting.id)}
                disabled={meeting.trangThai === MeetingStatus.DaHuy}
                className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                Xác nhận tham gia
              </button>
              <button
                id="btn-modal-reject"
                onClick={() => onReject(meeting.id)}
                disabled={meeting.trangThai === MeetingStatus.DaHuy}
                className="flex-1 sm:flex-initial px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 disabled:text-slate-400 disabled:bg-slate-100 border border-rose-200 disabled:border-slate-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Từ chối
              </button>
            </div>

            {/* Organizer Actions */}
            {isOrganizer && meeting.trangThai !== MeetingStatus.DaHuy && (
              <div className="flex items-center gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200">
                <button
                  id="btn-modal-edit"
                  onClick={() => {
                    onEdit(meeting);
                    onClose();
                  }}
                  className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold rounded-xl transition-colors flex items-center justify-center space-x-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Sửa</span>
                </button>
                <button
                  id="btn-modal-cancel"
                  onClick={() => onCancel(meeting.id)}
                  className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold rounded-xl transition-colors flex items-center justify-center space-x-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hủy cuộc họp</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
