/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Role, AccountStatus } from "../types";
import {
  Users,
  Shield,
  Lock,
  Unlock,
  UserPlus,
  TrendingUp,
  Settings,
  ShieldAlert,
  Calendar,
  Layers,
  BarChart,
  Grid,
  Laptop,
  Check,
  AlertCircle
} from "lucide-react";

interface AdminDashboardProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  users: User[];
  onLockUnlockUser: (userId: string, status: AccountStatus) => void;
  onUpdateUserRole: (userId: string, role: Role) => void;
  onAddUser: (newUser: User) => void;
  onDeleteUser: (userId: string) => { success: boolean; message: string };
  onShowSuccessToast: (msg: string) => void;
}

export default function AdminDashboard({
  activeTab,
  setActiveTab,
  users,
  onLockUnlockUser,
  onUpdateUserRole,
  onAddUser,
  onDeleteUser,
  onShowSuccessToast,
}: AdminDashboardProps) {

  // Create User States
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<Role>(Role.NhanVien);
  const [formError, setFormError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // System Config Settings
  const [meetingLimit, setMeetingLimit] = useState("120");
  const [smtpServer, setSmtpServer] = useState("smtp.office365.com");
  const [enableEmail, setEnableEmail] = useState(true);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!newUserName.trim() || !newUserEmail.trim()) {
      setFormError("Vui lòng điền họ tên và email hợp lệ.");
      return;
    }

    if (!newUserEmail.includes("@")) {
      setFormError("Địa chỉ email không đúng định dạng.");
      return;
    }

    if (users.some((u) => u.email.toLowerCase() === newUserEmail.toLowerCase())) {
      setFormError("Email này đã tồn tại trong hệ thống.");
      return;
    }

    const payload: User = {
      id: `U-0${users.length + 1}`,
      hoTen: newUserName.trim(),
      email: newUserEmail.trim(),
      vaiTro: newUserRole,
      trangThai: AccountStatus.HoatDong,
    };

    onAddUser(payload);
    onShowSuccessToast("Tạo tài khoản người dùng thành công");
    
    // reset
    setNewUserName("");
    setNewUserEmail("");
    setNewUserRole(Role.NhanVien);
    setShowAddForm(false);
  };

  return (
    <div id="admin-dashboard-root" className="space-y-6">
      
      {/* 1. TỔNG QUAN TAB (STATISTICS CARDS + CHARTS) */}
      {activeTab === "tong-quan" && (
        <div className="space-y-6" id="panel-admin-tongquan">
          
          {/* Admin Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase">Cuộc họp trong tháng</p>
                <h4 className="text-2xl font-extrabold text-slate-900 mt-1">48 cuộc họp</h4>
                <p className="text-[10px] text-emerald-600 font-medium mt-1">↑ 18% so với tháng trước</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase">Phòng được dùng nhiều nhất</p>
                <h4 className="text-xl font-extrabold text-blue-600 mt-1">Phòng họp A</h4>
                <p className="text-[10px] text-slate-400 mt-1">Sử dụng 12.5 giờ trong tuần này</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase">Người tổ chức nhiều nhất</p>
                <h4 className="text-xl font-extrabold text-slate-900 mt-1">Nguyễn Văn A</h4>
                <p className="text-[10px] text-blue-500 font-medium mt-1">Đã lên lịch 14 cuộc họp</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase">Tổng tài khoản hoạt động</p>
                <h4 className="text-2xl font-extrabold text-emerald-600 mt-1">
                  {users.filter(u => u.trangThai === AccountStatus.HoatDong).length} / {users.length}
                </h4>
                <p className="text-[10px] text-slate-400 mt-1">Có 1 tài khoản đang bị khóa</p>
              </div>
            </div>
          </div>

          {/* Charts panel - Beautiful responsive pure CSS layouts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Chart 1: Cuộc họp theo tháng */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h4 className="font-bold text-sm text-slate-800 flex items-center space-x-1.5">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <span>Biểu đồ thống kê cuộc họp theo tháng</span>
              </h4>
              <p className="text-[11px] text-slate-400">Số lượng cuộc họp được thiết lập thành công từ đầu năm 2026.</p>
              
              <div className="flex items-end justify-between h-48 pt-6 px-4 border-b border-l border-slate-100">
                {[
                  { m: "Tháng 1", v: 22, height: "h-[45%]" },
                  { m: "Tháng 2", v: 28, height: "h-[55%]" },
                  { m: "Tháng 3", v: 34, height: "h-[70%]" },
                  { m: "Tháng 4", v: 40, height: "h-[80%]" },
                  { m: "Tháng 5", v: 45, height: "h-[90%]" },
                  { m: "Tháng 6", v: 48, height: "h-[100%]" },
                ].map((item) => (
                  <div key={item.m} className="flex flex-col items-center flex-1 group">
                    <span className="text-[10px] text-blue-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity mb-1">
                      {item.v}
                    </span>
                    <div className={`w-8 ${item.height} bg-blue-600 hover:bg-blue-500 rounded-t-lg transition-all shadow-md shadow-blue-900/10`}></div>
                    <span className="text-[9px] text-slate-400 mt-2 rotate-12 sm:rotate-0">{item.m}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart 2: Hiệu suất sử dụng phòng họp */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h4 className="font-bold text-sm text-slate-800 flex items-center space-x-1.5">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>Hiệu suất sử dụng phòng họp (%)</span>
              </h4>
              <p className="text-[11px] text-slate-400">Tỷ lệ chiếm chỗ thực tế trên tổng thời gian làm việc hàng tuần.</p>

              <div className="space-y-4 pt-4">
                {[
                  { name: "Phòng họp A (PH-A)", pct: 82, color: "bg-emerald-500" },
                  { name: "Phòng họp B (PH-B)", pct: 64, color: "bg-amber-500" },
                  { name: "Phòng họp C (PH-C)", pct: 35, color: "bg-rose-500" },
                ].map((p) => (
                  <div key={p.name} className="space-y-1.5 text-xs">
                    <div className="flex justify-between font-semibold text-slate-700">
                      <span>{p.name}</span>
                      <span className="font-mono">{p.pct}%</span>
                    </div>
                    <div className="w-full h-3.5 bg-slate-50 border border-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${p.color} rounded-full transition-all`} style={{ width: `${p.pct}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. QUẢN LÝ TÀI KHOẢN TAB */}
      {activeTab === "quan-ly-tai-khoan" && (
        <div className="space-y-5" id="panel-quan-ly-tai-khoan">
          
          {/* Add user toggle */}
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div>
              <h4 className="font-bold text-sm text-slate-800">Quản trị người dùng & Phân quyền hệ thống</h4>
              <p className="text-[11px] text-slate-400">Tạo mới, tạm khóa hoặc phân cấp quyền hoạt động của từng nhân sự.</p>
            </div>
            <button
              id="btn-add-user-trigger"
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Tạo tài khoản mới</span>
            </button>
          </div>

          {/* Add User Form overlay/expansion */}
          {showAddForm && (
            <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm max-w-xl mx-auto text-xs space-y-4">
              <h5 className="font-bold text-xs text-slate-800 border-b border-slate-100 pb-2">Đăng ký thành viên mới</h5>
              <form onSubmit={handleCreateUser} className="space-y-3.5">
                {formError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold mb-1">Họ và tên *</label>
                    <input
                      id="input-user-name"
                      type="text"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="Ví dụ: Hoàng Văn D"
                      className="w-full bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Địa chỉ email *</label>
                    <input
                      id="input-user-email"
                      type="text"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      placeholder="username@domain.com"
                      className="w-full bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Quyền hạn truy cập</label>
                  <select
                    id="input-user-role"
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as Role)}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs"
                  >
                    <option value={Role.NhanVien}>Nhân viên (Cơ bản)</option>
                    <option value={Role.QuanLyPhong}>Quản lý phòng họp (Điều phối)</option>
                    <option value={Role.Admin}>Administrator (Quản trị hệ thống)</option>
                  </select>
                </div>

                <div className="flex justify-end space-x-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg cursor-pointer"
                  >
                    Lưu tài khoản
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* User Table list */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase bg-slate-50">
                    <th className="px-5 py-3">Mã định danh</th>
                    <th className="px-5 py-3">Họ tên</th>
                    <th className="px-5 py-3">Địa chỉ Email</th>
                    <th className="px-5 py-3">Vai trò hệ thống</th>
                    <th className="px-5 py-3">Trạng thái</th>
                    <th className="px-5 py-3 text-right">Thao tác quản trị</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 font-mono text-slate-400">{user.id}</td>
                      <td className="px-5 py-4 font-semibold text-slate-950">{user.hoTen}</td>
                      <td className="px-5 py-4 font-medium text-slate-600">{user.email}</td>
                      <td className="px-5 py-4">
                        <select
                          id={`select-role-${user.id}`}
                          value={user.vaiTro}
                          onChange={(e) => {
                            onUpdateUserRole(user.id, e.target.value as Role);
                            onShowSuccessToast("Cập nhật quyền hạn thành công");
                          }}
                          className="bg-slate-50 border border-slate-200 rounded text-[11px] py-1 px-1.5 font-semibold text-blue-700"
                        >
                          <option value={Role.NhanVien}>{Role.NhanVien}</option>
                          <option value={Role.QuanLyPhong}>{Role.QuanLyPhong}</option>
                          <option value={Role.Admin}>{Role.Admin}</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          user.trangThai === AccountStatus.HoatDong
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}>
                          {user.trangThai}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                        {user.trangThai === AccountStatus.HoatDong ? (
                          <button
                            id={`btn-lock-${user.id}`}
                            onClick={() => {
                              onLockUnlockUser(user.id, AccountStatus.DaKhoa);
                              onShowSuccessToast("Khóa tài khoản thành công");
                            }}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg text-[10px]"
                            title="Khóa tài khoản"
                          >
                            <Lock className="w-3 h-3" />
                            <span>Khóa</span>
                          </button>
                        ) : (
                          <button
                            id={`btn-unlock-${user.id}`}
                            onClick={() => {
                              onLockUnlockUser(user.id, AccountStatus.HoatDong);
                              onShowSuccessToast("Mở khóa tài khoản thành công");
                            }}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 text-emerald-700 hover:bg-emerald-50 border border-emerald-200 rounded-lg text-[10px]"
                            title="Mở khóa tài khoản"
                          >
                            <Unlock className="w-3 h-3" />
                            <span>Mở khóa</span>
                          </button>
                        )}
                        <button
                          id={`btn-edit-perm-${user.id}`}
                          onClick={() => setActiveTab("phan-quyen")}
                          className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-bold cursor-pointer"
                        >
                          Phân quyền
                        </button>
                        <button
                          id={`btn-delete-user-${user.id}`}
                          onClick={() => onDeleteUser(user.id)}
                          className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-lg text-[10px] font-bold cursor-pointer inline-flex items-center"
                          title="Xóa người dùng"
                        >
                          Xóa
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

      {/* 3. PHÂN QUYỀN TAB */}
      {activeTab === "phan-quyen" && (
        <div className="space-y-5" id="panel-phan-quyen">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm max-w-2xl mx-auto">
            <h4 className="font-bold text-sm text-slate-800 border-b border-slate-100 pb-3 flex items-center space-x-1.5">
              <Shield className="w-5 h-5 text-blue-600" />
              <span>Bảng phân quyền chi tiết các chức năng hệ thống</span>
            </h4>
            
            <p className="text-[11px] text-slate-400 mt-2">
              Chỉ sửa đổi khi cấu hình chính sách bảo mật tổng thể doanh nghiệp thay đổi. Mặc định tuân thủ bảo mật nội bộ.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs text-left border border-slate-100 rounded-lg">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 font-bold text-[10px] uppercase text-slate-400">
                    <th className="px-4 py-3">Danh mục Chức năng</th>
                    <th className="px-4 py-3 text-center">Nhân viên</th>
                    <th className="px-4 py-3 text-center">Quản lý phòng</th>
                    <th className="px-4 py-3 text-center">Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  {[
                    { fn: "Xem lịch họp chung & lịch cá nhân", nv: true, ql: true, ad: true },
                    { fn: "Đặt lịch họp mới / Sửa lịch họp", nv: true, ql: true, ad: true },
                    { fn: "Chỉnh sửa hoặc hủy lịch họp người khác", nv: false, ql: true, ad: true },
                    { fn: "Bảo trì / Thay đổi trạng thái phòng họp", nv: false, ql: true, ad: true },
                    { fn: "Thêm mới / Xóa phòng họp khỏi danh sách", nv: false, ql: true, ad: true },
                    { fn: "Khóa / Mở khóa tài khoản nhân sự", nv: false, ql: false, ad: true },
                    { fn: "Cấu hình tham số hệ thống & email gửi đi", nv: false, ql: false, ad: true },
                  ].map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-900">{row.fn}</td>
                      <td className="px-4 py-3 text-center">
                        <input type="checkbox" defaultChecked={row.nv} disabled className="rounded text-blue-600 w-3.5 h-3.5" />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input type="checkbox" defaultChecked={row.ql} disabled className="rounded text-blue-600 w-3.5 h-3.5" />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input type="checkbox" defaultChecked={row.ad} disabled className="rounded text-blue-600 w-3.5 h-3.5" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. DASHBOARD THỐNG KÊ TAB */}
      {activeTab === "dashboard-thong-ke" && (
        <div className="space-y-5" id="panel-thongke-chitiet">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-sm text-slate-800 flex items-center space-x-1.5 border-b border-slate-100 pb-2">
              <BarChart className="w-5 h-5 text-blue-600" />
              <span>Báo cáo hiệu suất vận hành toàn hệ thống</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-lg">
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Tổng số giờ sử dụng phòng họp</p>
                <h5 className="text-xl font-bold text-slate-900">10.5 giờ</h5>
                <p className="text-[10px] text-slate-400 mt-0.5">Thời gian tích lũy 7 ngày qua</p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-lg">
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Hiệu suất dùng ghế trung bình</p>
                <h5 className="text-xl font-bold text-blue-600">68% / công suất</h5>
                <p className="text-[10px] text-slate-400 mt-0.5">Số ghế trống được tối ưu tốt</p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-lg">
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Tỷ lệ cuộc họp hoàn thành đúng giờ</p>
                <h5 className="text-xl font-bold text-emerald-600">95% cuộc họp</h5>
                <p className="text-[10px] text-slate-400 mt-0.5">Chỉ có 5% kéo dài hơn dự kiến</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. CÀI ĐẶT TAB */}
      {activeTab === "cai-dat" && (
        <div className="space-y-5" id="panel-cai-dat">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm max-w-xl mx-auto text-xs space-y-4.5">
            <h4 className="font-bold text-sm text-slate-800 border-b border-slate-100 pb-3 flex items-center space-x-1.5">
              <Settings className="w-5 h-5 text-blue-600" />
              <span>Cấu hình tổng quan hệ thống</span>
            </h4>

            <div className="space-y-4.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Thời gian giới hạn đặt tối đa (Phút)</label>
                <input
                  type="number"
                  value={meetingLimit}
                  onChange={(e) => setMeetingLimit(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Địa chỉ máy chủ SMTP (Email)</label>
                <input
                  type="text"
                  value={smtpServer}
                  onChange={(e) => setSmtpServer(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-100"
                />
              </div>

              <label className="flex items-center space-x-3 bg-slate-50 border border-slate-100 p-3.5 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableEmail}
                  onChange={() => setEnableEmail(!enableEmail)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4.5 h-4.5 transition-colors"
                />
                <div>
                  <span className="font-semibold block text-slate-800">Bật thông báo qua Email</span>
                  <span className="text-[10px] text-slate-400 block">Tự động gửi thông báo thư mời đến tất cả thành viên khi đặt phòng thành công.</span>
                </div>
              </label>

              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <button
                  id="btn-save-settings"
                  type="button"
                  onClick={() => onShowSuccessToast("Cấu hình hệ thống được lưu thành công")}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  Lưu cấu hình
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
