/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Role } from "../types";
import { Video, ShieldAlert, Key, Mail, Shield, Eye, EyeOff } from "lucide-react";

interface LoginScreenProps {
  onLoginSuccess: (email: string, role: Role, name: string) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState("quanlyphong@domain.com");
  const [password, setPassword] = useState("••••••••");
  const [role, setRole] = useState<Role>(Role.QuanLyPhong);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Set default email based on role selection for easier testing
  const handleRoleChange = (selectedRole: Role) => {
    setRole(selectedRole);
    // Phiên bản demo vẫn hiển thị các vai trò để minh họa UI,
    // nhưng chỉ tự động điền và cho phép đăng nhập với Quản lý phòng họp.
    if (selectedRole === Role.QuanLyPhong) {
      setEmail("quanlyphong@domain.com");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Vui lòng nhập đầy đủ tên đăng nhập/email và mật khẩu.");
      return;
    }

    // Phiên bản tối giản chỉ cho phép đăng nhập với vai trò Quản lý phòng họp
    if (role !== Role.QuanLyPhong) {
      setError("Bản demo hiện chỉ hỗ trợ đăng nhập với vai trò Quản lý phòng họp.");
      return;
    }

    // Simple password validation (can accept default prefilled mock password or any password >= 6 chars)
    if (password !== "••••••••" && password.length < 6) {
      setError("Mật khẩu không chính xác hoặc quá ngắn. Vui lòng thử lại.");
      return;
    }

    onLoginSuccess(
      email.trim() || "quanlyphong@domain.com",
      Role.QuanLyPhong,
      "Trần Thị B"
    );
  };

  return (
    <div id="login-container" className="min-h-screen bg-slate-100/80 flex flex-col justify-center items-center px-4 relative overflow-hidden">
      {/* Dynamic Background Accents */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl"></div>

      {/* Main Login Card */}
      <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-slate-200 shadow-[0_10px_25px_rgba(0,0,0,0.06)] z-10 transition-all duration-300">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shadow-sm mb-4">
            <Video className="w-6 h-6" id="login-logo-icon" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight" id="login-system-name">
            Quản lý Lịch họp
          </h2>
          <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">
            Hệ thống Đặt lịch họp trực tuyến & Quản lý phòng họp nội bộ
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div id="login-error-msg" className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-start space-x-2.5">
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Role selection tabs */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Vai trò truy cập
            </label>
            <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
              {Object.values(Role).map((r) => (
                <button
                  id={`btn-login-role-${r}`}
                  key={r}
                  type="button"
                  onClick={() => handleRoleChange(r)}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all duration-150 ${
                    role === r
                      ? "bg-blue-600 text-white shadow"
                      : "text-slate-600 hover:text-slate-800"
                  }`}
                >
                  {r.split(" ")[0]} {/* Show short label */}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-blue-600/80 text-center mt-1.5 italic font-mono">
              * Hệ thống sẽ tự động điền tài khoản mẫu cho {role}
            </p>
          </div>

          {/* Email / Username */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Email / Tên đăng nhập
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                id="input-login-email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@domain.com"
                className="w-full bg-white border border-slate-300 hover:border-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-100 text-slate-800 pl-10 pr-4 py-2.5 rounded-xl text-xs transition-colors"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Mật khẩu
              </label>
              <a href="#" className="text-[11px] text-blue-600 hover:text-blue-700 font-semibold">Quên mật khẩu?</a>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Key className="w-4 h-4" />
              </span>
              <input
                id="input-login-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full bg-white border border-slate-300 hover:border-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-100 text-slate-800 pl-10 pr-10 py-2.5 rounded-xl text-xs transition-colors"
              />
              <button
                id="btn-login-toggle-password"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember account option */}
          <div className="flex items-center justify-between py-1 text-slate-600 text-xs">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500 w-4 h-4" />
              <span>Ghi nhớ tài khoản</span>
            </label>
            <span className="text-[10px] text-slate-400">UTC: 2026-06-24</span>
          </div>

          {/* Submit button */}
          <button
            id="btn-login-submit"
            type="submit"
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md active:scale-[0.98] transition-all duration-150 uppercase tracking-wider cursor-pointer"
          >
            Đăng nhập hệ thống
          </button>
        </form>

        {/* Footer info for system verification */}
        <div className="mt-8 pt-5 border-t border-slate-200 text-center">
          <p className="text-[10px] text-slate-400 flex items-center justify-center space-x-1">
            <Shield className="w-3.5 h-3.5 text-slate-400" />
            <span>Khu vực bảo mật mã hóa SSL 256-bit</span>
          </p>
        </div>
      </div>
    </div>
  );
}
