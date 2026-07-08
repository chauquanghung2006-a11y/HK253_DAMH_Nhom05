/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MeetingStatus, ParticipationStatus, RoomStatus, Room, Meeting, UsageHistory } from "./types";

// Initial rooms
export const initialRooms: Room[] = [
  {
    id: "PH-A",
    tenPhong: "Phòng họp A",
    soCho: 15,
    thietBi: ["Máy chiếu", "Camera", "Micro", "Bảng trắng"],
    trangThai: RoomStatus.Trong,
    thoiGianTrong: "08:00 - 12:00, 13:30 - 17:30",
  },
  {
    id: "PH-B",
    tenPhong: "Phòng họp B",
    soCho: 30,
    thietBi: ["Máy chiếu", "Camera", "Micro"],
    trangThai: RoomStatus.DangSuDung,
    thoiGianTrong: "15:00 - 18:00",
  },
  {
    id: "PH-C",
    tenPhong: "Phòng họp C",
    soCho: 8,
    thietBi: ["Micro", "Bảng trắng"],
    trangThai: RoomStatus.BaoTri,
    thoiGianTrong: "Không có (Bảo trì)",
  }
];

// Initial meetings
export const initialMeetings: Meeting[] = [
  {
    id: "M-01",
    tieuDe: "Họp Sprint Planning - Dự án Alpha",
    phongHopId: "PH-A",
    tenPhongHop: "Phòng họp A",
    thoiGianBatDau: "2026-06-25T09:00",
    thoiGianKetThuc: "2026-06-25T11:00",
    nguoiToChuc: "Nguyễn Văn A",
    nguoiToChucId: "U-01",
    nguoiThamGia: ["minhhong@domain.com", "ductung@domain.com", "quanlyphong@domain.com"],
    noiDung: "Lập kế hoạch phân bổ công việc cho Sprint 5 dự án Alpha. Thống nhất các mục tiêu quan trọng.",
    trangThai: MeetingStatus.SapDienRa,
    trangThaiCuaToi: ParticipationStatus.XacNhan,
  },
  {
    id: "M-02",
    tieuDe: "Họp Review & Retro Quý 2",
    phongHopId: "PH-B",
    tenPhongHop: "Phòng họp B",
    thoiGianBatDau: "2026-06-26T14:00",
    thoiGianKetThuc: "2026-06-26T16:00",
    nguoiToChuc: "Phạm Minh H",
    nguoiToChucId: "U-04",
    nguoiThamGia: ["nhanvien@domain.com", "ductung@domain.com"],
    noiDung: "Đánh giá kết quả kinh doanh quý 2, rút ra các bài học kinh nghiệm để cải tiến quy trình.",
    trangThai: MeetingStatus.SapDienRa,
    trangThaiCuaToi: ParticipationStatus.ChuaTraLoi,
  },
  {
    id: "M-03",
    tieuDe: "Họp Phòng Ban Marketing Định Kỳ",
    phongHopId: "PH-A",
    tenPhongHop: "Phòng họp A",
    thoiGianBatDau: "2026-06-24T16:00",
    thoiGianKetThuc: "2026-06-24T17:30",
    nguoiToChuc: "Trần Thị B",
    nguoiToChucId: "U-02",
    nguoiThamGia: ["nhanvien@domain.com", "minhhong@domain.com"],
    noiDung: "Thảo luận chiến dịch quảng cáo tháng 7. Xem xét ngân sách và KPIs đề xuất.",
    trangThai: MeetingStatus.DaXacNhan,
    trangThaiCuaToi: ParticipationStatus.XacNhan,
  }
];

// Initial usage history of meeting rooms
export const initialHistory: UsageHistory[] = [
  {
    id: "H-01",
    tenPhong: "Phòng họp A",
    tenCuocHop: "Họp Kỹ thuật & Infra",
    nguoiToChuc: "Nguyễn Văn A",
    thoiGianBatDau: "2026-06-23T08:30",
    thoiGianKetThuc: "2026-06-23T11:30",
    tongGio: 3.0,
  },
  {
    id: "H-02",
    tenPhong: "Phòng họp B",
    tenCuocHop: "Phỏng vấn ứng viên Senior Dev",
    nguoiToChuc: "Trần Thị B",
    thoiGianBatDau: "2026-06-23T14:00",
    thoiGianKetThuc: "2026-06-23T15:30",
    tongGio: 1.5,
  },
  {
    id: "H-03",
    tenPhong: "Phòng họp C",
    tenCuocHop: "Thảo luận Kiến trúc Microservices",
    nguoiToChuc: "Phạm Minh H",
    thoiGianBatDau: "2026-06-22T09:00",
    thoiGianKetThuc: "2026-06-22T12:00",
    tongGio: 3.0,
  },
  {
    id: "H-04",
    tenPhong: "Phòng họp A",
    tenCuocHop: "Kick-off Dự án Beta",
    nguoiToChuc: "Nguyễn Văn A",
    thoiGianBatDau: "2026-06-22T14:00",
    thoiGianKetThuc: "2026-06-22T17:00",
    tongGio: 3.0,
  }
];

// Initial notifications
export const initialNotifications: Notification[] = [
  {
    id: "N-01",
    tieuDe: "Thông báo mời họp: Họp Sprint Planning - Dự án Alpha",
    noiDung: "Bạn được mời tham dự họp Sprint Planning bởi Nguyễn Văn A vào lúc 09:00 ngày 25/06/2026 tại Phòng họp A.",
    thoiGian: "2026-06-24 08:00",
    trangThai: "Chưa đọc",
    loai: "Mời họp",
  },
  {
    id: "N-02",
    tieuDe: "Thông báo mời họp: Họp Review & Retro Quý 2",
    noiDung: "Bạn có lời mời tham gia cuộc họp Review & Retro Quý 2 vào lúc 14:00 ngày 26/06/2026 tại Phòng họp B.",
    thoiGian: "2026-06-24 07:30",
    trangThai: "Chưa đọc",
    loai: "Mời họp",
  },
  {
    id: "N-03",
    tieuDe: "Thông báo cập nhật lịch họp: Họp Phòng Ban Marketing Định Kỳ",
    noiDung: "Cuộc họp phòng Marketing đã dời lịch từ 15:30 sang 16:00 ngày 24/06/2026 tại Phòng họp A. Vui lòng xác nhận lại.",
    thoiGian: "2026-06-23 17:00",
    trangThai: "Đã đọc",
    loai: "Cập nhật",
  },
  {
    id: "N-04",
    tieuDe: "Thông báo hủy họp: Đào tạo nội bộ Agile/Scrum",
    noiDung: "Cuộc họp đào tạo nội bộ Agile/Scrum dự kiến vào ngày 24/06/2026 đã bị hủy do người hướng dẫn bận đột xuất.",
    thoiGian: "2026-06-23 11:15",
    trangThai: "Đã đọc",
    loai: "Hủy họp",
  }
];

// Helper to interact with LocalStorage
export const getStorageData = <T>(key: string, defaultValue: T): T => {
  if (typeof window === "undefined") return defaultValue;
  const stored = localStorage.getItem(key);
  if (stored) {
    try {
      return JSON.parse(stored) as T;
    } catch {
      return defaultValue;
    }
  }
  return defaultValue;
};

export const setStorageData = <T>(key: string, value: T): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(value));
  }
};
