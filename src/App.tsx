/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Role, Meeting, Room, UsageHistory } from "./types";
import {
  initialMeetings,
  initialRooms,
  initialHistory,
  getStorageData,
  setStorageData
} from "./mockData";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import LoginScreen from "./components/LoginScreen";
import QuanLyDashboard from "./components/QuanLyDashboard";
import NotificationToast, { ToastMessage } from "./components/NotificationToast";

export default function App() {
  // Session states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return getStorageData<boolean>("QL_IS_LOGGED_IN", false);
  });
  const [currentRole, setCurrentRole] = useState<Role>(() => {
    // Ứng dụng đã được tối giản chỉ còn vai trò Quản lý phòng họp
    return getStorageData<Role>("QL_CURRENT_ROLE", Role.QuanLyPhong);
  });
  const [currentUserName, setCurrentUserName] = useState<string>(() => {
    return getStorageData<string>("QL_USER_NAME", "Trần Thị B");
  });

  // Database states
  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    return getStorageData<Meeting[]>("QL_MEETINGS", initialMeetings);
  });
  const [rooms, setRooms] = useState<Room[]>(() => {
    return getStorageData<Room[]>("QL_ROOMS", initialRooms);
  });
  const [usageHistory, setUsageHistory] = useState<UsageHistory[]>(() => {
    return getStorageData<UsageHistory[]>("QL_HISTORY", initialHistory);
  });

  // UI Active router states
  const [activeTab, setActiveTab] = useState<string>("tong-quan");
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  // Toast notifications manager
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Synchronize state changes to LocalStorage
  useEffect(() => {
    setStorageData("QL_IS_LOGGED_IN", isLoggedIn);
    setStorageData("QL_CURRENT_ROLE", currentRole);
    setStorageData("QL_USER_NAME", currentUserName);
  }, [isLoggedIn, currentRole, currentUserName]);

  useEffect(() => {
    setStorageData("QL_MEETINGS", meetings);
  }, [meetings]);

  useEffect(() => {
    setStorageData("QL_ROOMS", rooms);
  }, [rooms]);

  useEffect(() => {
    setStorageData("QL_HISTORY", usageHistory);
  }, [usageHistory]);

  // Toast display trigger
  const addToast = (message: string, type: "success" | "error" | "info" | "warning" = "success") => {
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Login handler
  const handleLoginSuccess = (email: string, role: Role, name: string) => {
    // Luôn đưa người dùng về vai trò Quản lý phòng họp trong phiên bản tối giản
    setCurrentRole(Role.QuanLyPhong);
    setCurrentUserName(name);
    setIsLoggedIn(true);
    setActiveTab("tong-quan");
    addToast(`Chào mừng ${name} đăng nhập thành công với quyền Quản lý phòng họp!`, "success");
  };

  // Log out handler
  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveTab("tong-quan");
    setEditingRoom(null);
    addToast("Đăng xuất tài khoản thành công.", "info");
  };

  // Room Management
  const handleAddRoom = (newRoom: Room) => {
    setRooms((prev) => [...prev, newRoom]);
  };

  const handleUpdateRoom = (updatedRoom: Room) => {
    setRooms((prev) => prev.map((r) => (r.id === updatedRoom.id ? updatedRoom : r)));
  };

  const handleDeleteRoom = (roomId: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Session Screen router */}
      {!isLoggedIn ? (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      ) : (
        <div className="flex h-screen overflow-hidden">
          
          {/* 1. SIDEBAR NAVIGATION */}
          <Sidebar
            currentRole={currentRole}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onLogout={handleLogout}
            unreadNotificationsCount={0}
            userName={currentUserName}
          />

          {/* 2. HEADER & CENTRAL LAYOUT CONTENT */}
          <div className="flex-1 flex flex-col pl-64 overflow-hidden">
            
            {/* Header section */}
            <Header
              currentRole={currentRole}
              userName={currentUserName}
            />

            {/* Central core viewport */}
            <main className="flex-1 overflow-y-auto p-6 pt-22 bg-slate-50/50">
              <QuanLyDashboard
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                rooms={rooms}
                meetings={meetings}
                onAddRoom={handleAddRoom}
                onUpdateRoom={handleUpdateRoom}
                onDeleteRoom={handleDeleteRoom}
                usageHistory={usageHistory}
                editingRoom={editingRoom}
                setEditingRoom={setEditingRoom}
                onShowToast={addToast}
              />
            </main>
          </div>
          {/* Toast thông báo trạng thái thao tác */}
          <NotificationToast toasts={toasts} onRemoveToast={removeToast} />

        </div>
      )}
    </div>
  );
}
