import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { AppNotification } from '../types';
import { Bell, Check, ExternalLink, Trash2, Clock, CheckCircle2, MessageSquare, Briefcase } from 'lucide-react';

export const NotificationDropdown: React.FC = () => {
  const {
    notifications,
    markNotificationRead,
    clearAllNotifications,
    currentUser,
    setActiveTab,
    language,
  } = useApp();

  const isBn = language === 'bn';

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter notifications for current user (or all if admin)
  const userNotifications = notifications.filter((n) => {
    if (currentUser.role === 'admin') return true;
    return (
      n.targetUserId === currentUser.id ||
      n.targetUserId === 'all' ||
      (currentUser.phone && n.targetUserId === currentUser.phone)
    );
  });

  const unreadCount = userNotifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notif: AppNotification) => {
    markNotificationRead(notif.id);
    if (notif.linkTab) {
      setActiveTab(notif.linkTab as any);
    }
    setIsOpen(false);
  };

  const getNotifIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'quote_received':
        return <Briefcase className="w-4 h-4 text-blue-600" />;
      case 'quote_accepted':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'review_received':
        return <MessageSquare className="w-4 h-4 text-amber-500" />;
      default:
        return <Bell className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
        title={isBn ? 'বিজ্ঞপ্তি' : 'Notifications'}
        aria-label={isBn ? 'বিজ্ঞপ্তি দেখুন' : 'View notifications'}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 py-3 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="flex items-center justify-between px-4 pb-2.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-slate-900">
                {isBn ? 'বিজ্ঞপ্তি' : 'Notifications'}
              </span>
              {unreadCount > 0 && (
                <span className="bg-blue-100 text-blue-800 text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
                  {unreadCount} {isBn ? 'নতুন' : 'new'}
                </span>
              )}
            </div>

            {userNotifications.length > 0 && (
              <button
                onClick={clearAllNotifications}
                className="text-[11px] text-slate-400 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>{isBn ? 'সব মুছুন' : 'Clear All'}</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {userNotifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-600">
                  {isBn ? 'এখনও কোনো বিজ্ঞপ্তি নেই' : 'No notifications yet'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {isBn
                    ? 'কোটেশন, বুকিং এবং রিভিউ সংক্রান্ত আপডেট এখানে দেখা যাবে।'
                    : 'Updates on quotes, bookings, and reviews will appear here.'}
                </p>
              </div>
            ) : (
              userNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer text-xs flex items-start gap-3 ${
                    !notif.read ? 'bg-blue-50/50' : ''
                  }`}
                >
                  <div className="p-2 rounded-xl bg-white border border-slate-200 shrink-0 shadow-xs">
                    {getNotifIcon(notif.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <p className={`truncate text-xs ${!notif.read ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                        {notif.title}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0">{notif.createdAt}</span>
                    </div>

                    <p className="text-slate-600 text-[11px] line-clamp-2 leading-tight">
                      {notif.message}
                    </p>

                    {notif.linkTab && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 mt-1">
                        <span>{isBn ? 'বিস্তারিত দেখুন' : 'View details'}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>

                  {!notif.read && (
                    <div className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
