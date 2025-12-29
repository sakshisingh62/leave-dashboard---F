import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Hook for real-time notifications with polling
export const useNotifications = (role, pollingInterval = 30000) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(true);
  const previousDataRef = useRef(null);
  const intervalRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const headers = { Authorization: `Bearer ${token}` };
      let newNotifications = [];

      if (role === 'student') {
        // Fetch student's leave requests
        const res = await axios.get(`${API_URL}/leave/my-requests`, { headers });
        const leaves = res.data.data;
        
        // Generate notifications from recent status changes
        newNotifications = leaves.slice(0, 10).map(leave => ({
          id: leave._id,
          type: leave.status === 'approved' ? 'success' : 
                leave.status === 'rejected' ? 'error' : 'info',
          title: leave.status === 'pending' ? 'Leave Pending' :
                 leave.status === 'approved' ? 'Leave Approved! 🎉' :
                 'Leave Rejected',
          message: `${leave.reason.substring(0, 50)}${leave.reason.length > 50 ? '...' : ''}`,
          time: new Date(leave.updatedAt || leave.createdAt),
          read: false,
          leaveId: leave._id,
          status: leave.status
        }));

        // Check for new status changes
        if (previousDataRef.current) {
          const prevMap = new Map(previousDataRef.current.map(l => [l._id, l.status]));
          leaves.forEach(leave => {
            const prevStatus = prevMap.get(leave._id);
            if (prevStatus && prevStatus !== leave.status) {
              // Status changed! Show browser notification if permitted
              showBrowserNotification(
                leave.status === 'approved' ? 'Leave Approved! 🎉' : 'Leave Rejected',
                leave.reason.substring(0, 100)
              );
            }
          });
        }
        previousDataRef.current = leaves;

      } else if (role === 'teacher') {
        // Fetch pending leaves for teacher
        const res = await axios.get(`${API_URL}/leave/pending`, { headers });
        const pendingLeaves = res.data.data;

        newNotifications = pendingLeaves.map(leave => ({
          id: leave._id,
          type: 'warning',
          title: 'New Leave Request',
          message: `${leave.student?.name || 'Student'}: ${leave.reason.substring(0, 40)}...`,
          time: new Date(leave.createdAt),
          read: false,
          leaveId: leave._id,
          studentName: leave.student?.name
        }));

        // Check for new leave requests
        if (previousDataRef.current) {
          const prevIds = new Set(previousDataRef.current.map(l => l._id));
          const newLeaves = pendingLeaves.filter(l => !prevIds.has(l._id));
          if (newLeaves.length > 0) {
            showBrowserNotification(
              `${newLeaves.length} New Leave Request${newLeaves.length > 1 ? 's' : ''}`,
              newLeaves.map(l => l.student?.name || 'Student').join(', ')
            );
          }
        }
        previousDataRef.current = pendingLeaves;
      }

      // Sort by time, newest first
      newNotifications.sort((a, b) => b.time - a.time);
      
      setNotifications(newNotifications);
      setUnreadCount(newNotifications.filter(n => !n.read).length);
      setIsConnected(true);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setIsConnected(false);
    }
  }, [role]);

  // Show browser notification
  const showBrowserNotification = (title, body) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'leave-portal-notification',
        renotify: true
      });
    }
  };

  // Request notification permission
  const requestPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }, []);

  // Mark notification as read
  const markAsRead = useCallback((notificationId) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  }, []);

  // Mark all as read
  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  }, []);

  // Clear all notifications
  const clearAll = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  // Start polling
  useEffect(() => {
    fetchNotifications();
    requestPermission();

    intervalRef.current = setInterval(fetchNotifications, pollingInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchNotifications, pollingInterval, requestPermission]);

  // Manual refresh
  const refresh = useCallback(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return {
    notifications,
    unreadCount,
    isConnected,
    markAsRead,
    markAllAsRead,
    clearAll,
    refresh
  };
};

// Notification dropdown component
export const NotificationDropdown = ({ 
  notifications, 
  unreadCount, 
  onMarkAsRead, 
  onMarkAllAsRead,
  onClearAll,
  onClose,
  isDarkMode,
  role
}) => {
  const formatTime = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⏳';
      default: return '📋';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'success': return 'border-l-green-500';
      case 'error': return 'border-l-red-500';
      case 'warning': return 'border-l-yellow-500';
      default: return 'border-l-blue-500';
    }
  };

  return (
    <div className={`absolute right-0 top-full mt-2 w-80 md:w-96 rounded-xl shadow-2xl overflow-hidden z-50 animate-scaleIn origin-top-right ${
      isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
    }`}>
      {/* Header */}
      <div className={`px-4 py-3 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Notifications
            </h3>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <>
                <button
                  onClick={onMarkAllAsRead}
                  className={`text-xs hover:underline ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}
                >
                  Mark all read
                </button>
                <span className={isDarkMode ? 'text-gray-600' : 'text-gray-300'}>|</span>
                <button
                  onClick={onClearAll}
                  className={`text-xs hover:underline ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}
                >
                  Clear all
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <div className="text-4xl mb-2">🔔</div>
            <p className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>
              No notifications yet
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => onMarkAsRead(notification.id)}
              className={`px-4 py-3 border-l-4 cursor-pointer transition-colors ${getTypeColor(notification.type)} ${
                notification.read 
                  ? (isDarkMode ? 'bg-gray-800' : 'bg-white') 
                  : (isDarkMode ? 'bg-gray-700/50' : 'bg-blue-50/50')
              } ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">{getIcon(notification.type)}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`font-medium text-sm truncate ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      {notification.title}
                    </p>
                    <span className={`text-xs whitespace-nowrap ${
                      isDarkMode ? 'text-gray-500' : 'text-gray-400'
                    }`}>
                      {formatTime(notification.time)}
                    </span>
                  </div>
                  <p className={`text-sm mt-0.5 truncate ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    {notification.message}
                  </p>
                </div>
                {!notification.read && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className={`px-4 py-2 border-t text-center ${
        isDarkMode ? 'border-gray-700 bg-gray-800/50' : 'border-gray-100 bg-gray-50'
      }`}>
        <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
          Auto-refreshes every 30 seconds
        </p>
      </div>
    </div>
  );
};

// Notification Bell component with unread badge
export const NotificationBell = ({ unreadCount, onClick, isDarkMode }) => {
  return (
    <button
      onClick={onClick}
      className={`relative p-2 rounded-lg transition-colors ${
        isDarkMode 
          ? 'hover:bg-gray-700 text-gray-300' 
          : 'hover:bg-gray-100 text-gray-600'
      }`}
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" 
        />
      </svg>
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium animate-pulse">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </button>
  );
};

export default useNotifications;
