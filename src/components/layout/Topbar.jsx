"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  ChevronDown,
  KeyRound,
  LogOut,
  Menu,
  UserCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { adminService } from "@/services/admin.service";
import { formatDateTime } from "@/utils/formatters";

export function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await adminService.getNotifications();
      setNotifications(Array.isArray(res?.data) ? res.data : []);
    } catch {
      // Notifications endpoint optional when backend not yet connected
      setNotifications([]);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#e2e8e1] bg-white/95 px-4 sm:px-6 backdrop-blur-xs no-print">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg border border-[#d4ddd3] p-2 text-[#1c2420] hover:bg-[#f5f7f4] lg:hidden cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:block">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#14532d]">
            N.S.R Poultry Farms &amp; Feeds
          </p>
          <p className="text-[11px] text-[#64746b]">
            Integrated Farm, Egg Sales &amp; Feed Mill Operations
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Notifications dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              const next = !notifOpen;
              setNotifOpen(next);
              if (next) loadNotifications();
            }}
            className="relative rounded-lg border border-[#e2e8e1] bg-white p-2 text-[#4a5a50] hover:bg-[#f5f7f4] cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#e2e8e1] bg-white shadow-lg overflow-hidden">
              <div className="border-b border-[#e2e8e1] px-4 py-2.5 flex items-center justify-between bg-[#f8faf7]">
                <span className="text-xs font-semibold text-[#1c2420]">
                  Notifications
                </span>
                <span className="text-[11px] text-[#64746b]">
                  {unreadCount} unread
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#eef2ed]">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-[#64746b]">
                    No new notifications.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`px-4 py-3 text-xs ${
                        n.read ? "bg-white" : "bg-[#ecfdf3]/50"
                      }`}
                    >
                      <p className="font-medium text-[#1c2420]">{n.title}</p>
                      {n.message && (
                        <p className="mt-0.5 text-[#5c6b61]">{n.message}</p>
                      )}
                      <p className="mt-1 text-[10px] text-[#86948a]">
                        {formatDateTime(n.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2.5 rounded-lg border border-[#e2e8e1] bg-white px-2.5 py-1.5 hover:bg-[#f5f7f4] cursor-pointer"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14532d] text-xs font-bold text-white">
              {(user?.name || user?.fullName || user?.email || "U")
                .charAt(0)
                .toUpperCase()}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-[#1c2420] leading-tight">
                {user?.name || user?.fullName || "Authenticated User"}
              </p>
              <p className="text-[10px] text-[#5c6b61] leading-tight">
                {user?.role?.name || user?.roleName || "Staff"}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[#64746b]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#e2e8e1] bg-white py-1.5 shadow-lg">
              <div className="border-b border-[#eef2ed] px-4 py-2">
                <p className="text-xs font-semibold text-[#1c2420] truncate">
                  {user?.name || user?.fullName || "User"}
                </p>
                <p className="text-[11px] text-[#64746b] truncate">
                  {user?.email || ""}
                </p>
              </div>
              <Link
                href="/administration/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-xs text-[#1c2420] hover:bg-[#f5f7f4]"
              >
                <UserCircle className="h-4 w-4 text-[#5c6b61]" />
                My Profile
              </Link>
              <Link
                href="/administration/profile?tab=password"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-xs text-[#1c2420] hover:bg-[#f5f7f4]"
              >
                <KeyRound className="h-4 w-4 text-[#5c6b61]" />
                Change Password
              </Link>
              <div className="my-1 border-t border-[#eef2ed]" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
