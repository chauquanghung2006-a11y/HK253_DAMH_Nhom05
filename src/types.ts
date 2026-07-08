/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Role {
  NhanVien = "Nhân viên",
  QuanLyPhong = "Quản lý phòng họp",
  Admin = "Administrator"
}

export enum MeetingStatus {
  SapDienRa = "Sắp diễn ra",
  DaXacNhan = "Đã xác nhận",
  DaHuy = "Đã hủy"
}

export enum ParticipationStatus {
  ChuaTraLoi = "Chưa trả lời",
  XacNhan = "Xác nhận tham gia",
  TuChoi = "Từ chối"
}

export enum RoomStatus {
  Trong = "Trống",
  DangSuDung = "Đang sử dụng",
  BaoTri = "Bảo trì"
}

export enum AccountStatus {
  HoatDong = "Hoạt động",
  DaKhoa = "Đã khóa"
}

export interface User {
  id: string;
  hoTen: string;
  email: string;
  vaiTro: Role;
  trangThai: AccountStatus;
}

export interface Room {
  id: string; // Mã phòng (e.g., "PH-A")
  tenPhong: string;
  soCho: number;
  thietBi: string[]; // e.g. ["Máy chiếu", "Camera", "Micro", "Bảng trắng"]
  trangThai: RoomStatus;
  thoiGianTrong: string; // Text description, e.g., "08:00 - 12:00, 14:00 - 18:00"
}

export interface Meeting {
  id: string;
  tieuDe: string;
  phongHopId: string; // Reference to Room.id
  tenPhongHop: string; // Room name
  thoiGianBatDau: string; // "YYYY-MM-DDTHH:MM"
  thoiGianKetThuc: string; // "YYYY-MM-DDTHH:MM"
  nguoiToChuc: string; // User hoTen or email
  nguoiToChucId: string; // User.id
  nguoiThamGia: string[]; // list of emails or names
  noiDung: string;
  trangThai: MeetingStatus;
  trangThaiCuaToi: ParticipationStatus; // Participation status of current logged-in user
}

export interface UsageHistory {
  id: string;
  tenPhong: string;
  tenCuocHop: string;
  nguoiToChuc: string;
  thoiGianBatDau: string;
  thoiGianKetThuc: string;
  tongGio: number;
}

export interface Notification {
  id: string;
  tieuDe: string;
  noiDung: string;
  thoiGian: string; // formatted date-time
  trangThai: "Đã đọc" | "Chưa đọc";
  loai: "Mời họp" | "Cập nhật" | "Hủy họp" | "Nhắc lịch" | "Xác nhận";
}
