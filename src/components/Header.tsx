/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Role } from "../types";

interface HeaderProps {
  currentRole: Role;
  userName: string;
}

export default function Header({
  currentRole,
  userName,
}: HeaderProps) {
  return (
    <header id="top-header" className="h-16 bg-white border-b border-slate-200 fixed top-0 right-0 left-64 z-20 flex items-center justify-between px-6 shadow-sm">
      {/* Title & Page Header */}
      <div className="flex items-center space-x-3">
        <h2 className="text-lg font-bold text-slate-800 tracking-tight" id="header-system-title">
          Hệ thống Quản lý Lịch họp trực tuyến
        </h2>
        <span className="h-4 w-px bg-slate-200"></span>
        <span className="text-xs text-slate-500 font-medium">Cổng thông tin nội bộ</span>
      </div>

      {/* Right Side Control Panel */}
      <div className="flex items-center space-x-4">
        {/* Thông tin người dùng đang đăng nhập */}
        <div className="flex items-center space-x-2.5 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs">
            {userName.split(" ").pop()?.[0] || "U"}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-slate-700 leading-none">{userName}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{currentRole}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
