/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Role } from "../types";
import {
  LayoutDashboard,
  Calendar,
  PlusCircle,
  CalendarCheck,
  Bell,
  User,
  Users,
  DoorOpen,
  History,
  Activity,
  Shield,
  BarChart3,
  Settings,
  LogOut,
  Sliders,
  Video
} from "lucide-react";

interface SidebarProps {
  currentRole: Role;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  unreadNotificationsCount: number;
  userName: string;
}

export default function Sidebar({
  currentRole,
  activeTab,
  setActiveTab,
  onLogout,
  unreadNotificationsCount,
  userName,
}: SidebarProps) {
  // Define menu items based on Role
  const getMenuItems = () => {
    switch (currentRole) {
      case Role.NhanVien:
        return [
          { id: "tong-quan", label: "Tổng quan", icon: LayoutDashboard },
          { id: "lich-hop-ca-nhan", label: "Lịch họp cá nhân", icon: Calendar },
          { id: "tao-lich-hop", label: "Tạo lịch họp", icon: PlusCircle },
          { id: "cuoc-hop-da-tao", label: "Cuộc họp đã tạo", icon: CalendarCheck },
          { id: "thong-bao", label: "Thông báo", icon: Bell, badge: unreadNotificationsCount },
          { id: "tai-khoan", label: "Tài khoản", icon: User },
        ];
      case Role.QuanLyPhong:
        return [
          { id: "tong-quan", label: "Tổng quan", icon: LayoutDashboard },
          { id: "danh-sach-phong-hop", label: "Danh sách phòng họp", icon: DoorOpen },
          { id: "them-phong-hop", label: "Thêm phòng họp", icon: PlusCircle },
          { id: "lich-su-su-dung", label: "Lịch sử sử dụng", icon: History },
          { id: "trang-thai-phong", label: "Trạng thái phòng", icon: Activity },
          { id: "thong-bao", label: "Thông báo", icon: Bell, badge: unreadNotificationsCount },
        ];
      case Role.Admin:
        return [
          { id: "tong-quan", label: "Tổng quan", icon: LayoutDashboard },
          { id: "quan-ly-tai-khoan", label: "Quản lý tài khoản", icon: Users },
          { id: "phan-quyen", label: "Phân quyền", icon: Shield },
          { id: "dashboard-thong-ke", label: "Dashboard thống kê", icon: BarChart3 },
          { id: "cai-dat", label: "Cài đặt", icon: Settings },
          { id: "thong-bao", label: "Thông báo", icon: Bell, badge: unreadNotificationsCount },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <div id="left-sidebar" className="w-64 bg-slate-900 text-slate-100 flex flex-col h-screen fixed top-0 left-0 z-30 shadow-xl border-r border-slate-800">
      {/* Brand Logo */}
      <div className="p-5 border-b border-slate-800 flex items-center space-x-3 bg-slate-950">
        <div className="bg-blue-600 p-2 rounded-lg text-white">
          <Video className="w-5 h-5" id="sidebar-logo-icon" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-white uppercase"><span className="text-blue-500">●</span> Lịch họp</h1>
          <span className="text-[10px] text-slate-400 font-mono tracking-widest">PROTOTYPE V1.0</span>
        </div>
      </div>

      {/* User Quick Info */}
      <div className="p-4 bg-slate-900/50 border-b border-slate-800/80 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 font-bold text-sm">
          {userName.split(" ").pop()?.[0] || "U"}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-400">Đang đăng nhập:</p>
          <p className="text-sm font-semibold text-slate-200 truncate">{userName}</p>
          <p className="text-[10px] font-medium px-1.5 py-0.5 mt-0.5 rounded bg-blue-900/50 text-blue-300 border border-blue-800/60 inline-block">
            {currentRole}
          </p>
        </div>
      </div>

      {/* Menu items */}
      <div className="flex-1 py-4 overflow-y-auto space-y-1">
        <p className="px-6 text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-2">Chức năng chính</p>
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              id={`sidebar-menu-item-${item.id}`}
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-6 py-3 border-l-4 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-white/10 text-white border-blue-600"
                  : "text-slate-400 border-transparent hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-3">
                <IconComponent className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400 group-hover:text-white"}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 ? (
                <span id={`sidebar-badge-${item.id}`} className="px-2 py-0.5 text-xs font-semibold bg-rose-500 text-white rounded-full min-w-[20px] text-center mr-1">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Logout button */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/60">
        <button
          id="btn-sidebar-logout"
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-950/30 border border-rose-900/30 hover:border-rose-900/60 rounded-lg transition-colors duration-150"
        >
          <LogOut className="w-4 h-4" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  );
}
