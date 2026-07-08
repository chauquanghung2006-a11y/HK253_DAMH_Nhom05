/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { CheckCircle2, AlertTriangle, XCircle, X } from "lucide-react";

export interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
}

interface NotificationToastProps {
  toasts: ToastMessage[];
  onRemoveToast: (id: string) => void;
}

export default function NotificationToast({ toasts, onRemoveToast }: NotificationToastProps) {
  return (
    <div id="toast-container" className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2.5 max-w-md w-full sm:w-[420px]">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemoveToast} />
      ))}
    </div>
  );
}

interface ToastItemProps {
  key?: string;
  toast: ToastMessage;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, 6000); // 6 seconds before dismissing
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const getStyles = () => {
    switch (toast.type) {
      case "success":
        return {
          bg: "bg-emerald-50 border-emerald-200",
          text: "text-emerald-800",
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
        };
      case "error":
        return {
          bg: "bg-rose-50 border-rose-200",
          text: "text-rose-800",
          icon: <XCircle className="w-5 h-5 text-rose-500 shrink-0" />,
        };
      case "warning":
        return {
          bg: "bg-amber-50 border-amber-200",
          text: "text-amber-800",
          icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
        };
      default:
        return {
          bg: "bg-blue-50 border-blue-200",
          text: "text-blue-800",
          icon: <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />,
        };
    }
  };

  const style = getStyles();

  return (
    <div
      id={`toast-item-${toast.id}`}
      className={`flex items-start justify-between p-4 rounded-xl border shadow-lg ${style.bg} transition-all duration-300 transform translate-y-0 opacity-100 animate-in slide-in-from-bottom-5 duration-150`}
    >
      <div className="flex items-start space-x-3">
        {style.icon}
        <div>
          <p className={`text-xs font-semibold leading-relaxed ${style.text}`}>
            {toast.message}
          </p>
        </div>
      </div>
      <button
        id={`btn-close-toast-${toast.id}`}
        onClick={() => onRemove(toast.id)}
        className="p-1 text-slate-400 hover:text-slate-600 rounded-full transition-colors ml-2 hover:bg-black/5"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
