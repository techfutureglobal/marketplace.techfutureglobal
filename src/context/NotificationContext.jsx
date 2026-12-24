// ==============================================================================
// Notification & Custom Branded Modal Context
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// STRICT MANDATE: Replaces all native alert(), confirm(), and prompt() popups
// with custom branded, accessible dialog modals matching theme colors.
// ==============================================================================

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';
import { api } from '../services/api.js';
import { useRealtimeSync } from '../hooks/useRealtimeSync.js';
import { DB_TABLES } from '../config/dbFields.js';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [modalState, setModalState] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info', // 'info' | 'success' | 'warning' | 'danger'
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    isConfirm: false,
    onConfirm: null,
    onCancel: null
  });

  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = useCallback(async () => {
    const token = localStorage.getItem('microjob_token') || sessionStorage.getItem('microjob_token');
    if (!token) {
      setNotifications([]);
      return;
    }
    try {
      const res = await api.getNotifications();
      if (res?.success && Array.isArray(res.notifications)) {
        setNotifications(res.notifications);
      }
    } catch (err) {
      // Keep existing state on transient error
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 4000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useRealtimeSync(
    [
      DB_TABLES.NOTIFICATIONS,
      DB_TABLES.TASK_PROOFS,
      DB_TABLES.BUYER_ORDERS,
      DB_TABLES.ORDER_PAYMENTS,
      DB_TABLES.PROMOTION_TASKS,
      DB_TABLES.WALLETS,
      DB_TABLES.WALLET_TRANSACTIONS
    ],
    () => {
      fetchNotifications();
    },
    true,
    3000
  );

  // Toast Dispatcher
  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts(prev => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Custom Branded Alert (replaces window.alert)
  const showAlertModal = useCallback(({ title, message, type = 'info', buttonText = 'OK' }) => {
    return new Promise((resolve) => {
      setModalState({
        isOpen: true,
        title: title || 'Notice',
        message: message || '',
        type,
        confirmText: buttonText,
        cancelText: '',
        isConfirm: false,
        onConfirm: () => {
          setModalState(s => ({ ...s, isOpen: false }));
          resolve(true);
        },
        onCancel: () => {
          setModalState(s => ({ ...s, isOpen: false }));
          resolve(true);
        }
      });
    });
  }, []);

  // Custom Branded Confirm (replaces window.confirm)
  const showConfirmModal = useCallback(({ title, message, type = 'warning', confirmText = 'Yes, Proceed', cancelText = 'Cancel' }) => {
    return new Promise((resolve) => {
      setModalState({
        isOpen: true,
        title: title || 'Are you sure?',
        message: message || '',
        type,
        confirmText,
        cancelText,
        isConfirm: true,
        onConfirm: () => {
          setModalState(s => ({ ...s, isOpen: false }));
          resolve(true);
        },
        onCancel: () => {
          setModalState(s => ({ ...s, isOpen: false }));
          resolve(false);
        }
      });
    });
  }, []);

  const markNotificationAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    api.markNotificationRead(id).catch(() => {});
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    api.markAllNotificationsRead().catch(() => {});
  };

  return (
    <NotificationContext.Provider
      value={{
        showToast,
        showAlertModal,
        showConfirmModal,
        notifications,
        refreshNotifications: fetchNotifications,
        markNotificationAsRead,
        markAllAsRead,
        unreadCount: notifications.filter(n => !n.is_read).length
      }}
    >
      {children}

      {/* Floating Solid Toast Notifications (Zero Gradients, Vector Icons) */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map(toast => {
          let bgClass = 'bg-slate-900 text-white border-slate-700';
          let IconComponent = Info;
          if (toast.type === 'success') {
            bgClass = 'bg-emerald-800 text-white border-emerald-700';
            IconComponent = CheckCircle;
          } else if (toast.type === 'warning') {
            bgClass = 'bg-amber-800 text-white border-amber-700';
            IconComponent = AlertTriangle;
          } else if (toast.type === 'danger' || toast.type === 'error') {
            bgClass = 'bg-rose-800 text-white border-rose-700';
            IconComponent = AlertCircle;
          }

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto p-4 rounded border shadow-lg flex items-start gap-3 transition-all ${bgClass}`}
            >
              <IconComponent className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="flex-1 text-sm font-medium leading-relaxed">{toast.message}</div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="opacity-75 hover:opacity-100 p-0.5"
                aria-label="Dismiss toast"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Custom Branded Confirmation Modal Dialog (Accessible native dialog with light dismiss) */}
      {modalState.isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="branded-modal-title"
        >
          <div className="bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 rounded-lg max-w-md w-full p-6 shadow-2xl relative">
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-full flex-shrink-0 ${
                modalState.type === 'danger' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400' :
                modalState.type === 'warning' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400' :
                modalState.type === 'success' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400' :
                'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-400'
              }`}>
                {modalState.type === 'danger' && <AlertCircle className="w-6 h-6" />}
                {modalState.type === 'warning' && <AlertTriangle className="w-6 h-6" />}
                {modalState.type === 'success' && <CheckCircle className="w-6 h-6" />}
                {modalState.type === 'info' && <Info className="w-6 h-6" />}
              </div>
              <div className="flex-1">
                <h3 id="branded-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  {modalState.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-gray-300 leading-relaxed">
                  {modalState.message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              {modalState.isConfirm && (
                <button
                  type="button"
                  onClick={modalState.onCancel}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 rounded transition-colors"
                >
                  {modalState.cancelText || 'Cancel'}
                </button>
              )}
              <button
                type="button"
                onClick={modalState.onConfirm}
                className={`px-4 py-2 text-sm font-medium text-white rounded transition-colors ${
                  modalState.type === 'danger' ? 'bg-rose-700 hover:bg-rose-800' :
                  modalState.type === 'warning' ? 'bg-amber-700 hover:bg-amber-800' :
                  modalState.type === 'success' ? 'bg-emerald-700 hover:bg-emerald-800' :
                  'bg-teal-700 hover:bg-teal-800'
                }`}
              >
                {modalState.confirmText || 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);
