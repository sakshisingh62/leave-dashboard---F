import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  FileText, CheckCircle, XCircle, Clock, Calendar, User, MessageSquare,
  LogOut, Bell, TrendingUp, Users, Award, Search, Filter, Download,
  Zap, BookOpen, BarChart3, CalendarDays,
  Sun, Moon, Home, History, Flame, ChevronLeft, ChevronRight, Keyboard
} from 'lucide-react';
import AnalyticsDashboard from '../../components/AnalyticsDashboard';
import { exportToPDF, exportToExcel } from '../../utils/exportUtils';
import { DashboardSkeleton } from '../../components/Skeletons';
import MobileBottomNav from '../../components/MobileBottomNav';
import { useKeyboardShortcuts, getTeacherShortcuts, KeyboardShortcutsModal } from '../../hooks/useKeyboardShortcuts';
import { useNotifications, NotificationDropdown } from '../../hooks/useNotifications';
import TestManagement from '../../components/test/TestManagement';

// Calendar View Component
const CalendarView = ({ leaves, onLeaveClick }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [viewMode, setViewMode] = useState('month'); // month, week

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                  'July', 'August', 'September', 'October', 'November', 'December'];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days = [];
    
    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
      days.push({
        day: prevMonthLastDay - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, prevMonthLastDay - i)
      });
    }
    
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        day: i,
        isCurrentMonth: true,
        date: new Date(year, month, i)
      });
    }
    
    // Next month days
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        day: i,
        isCurrentMonth: false,
        date: new Date(year, month + 1, i)
      });
    }
    
    return days;
  };

  const getLeavesForDate = (date) => {
    return leaves.filter(leave => {
      const startDate = new Date(leave.startDate);
      const endDate = new Date(leave.endDate);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
      date.setHours(12, 0, 0, 0);
      return date >= startDate && date <= endDate;
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-emerald-500';
      case 'rejected': return 'bg-red-500';
      case 'pending': return 'bg-amber-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusBgColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-emerald-50 border-emerald-200';
      case 'rejected': return 'bg-red-50 border-red-200';
      case 'pending': return 'bg-amber-50 border-amber-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const navigateMonth = (direction) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1));
    setSelectedDate(null);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const isToday = (date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date) => {
    if (!selectedDate) return false;
    return date.getDate() === selectedDate.getDate() &&
           date.getMonth() === selectedDate.getMonth() &&
           date.getFullYear() === selectedDate.getFullYear();
  };

  const calendarDays = getDaysInMonth(currentDate);
  const selectedDateLeaves = selectedDate ? getLeavesForDate(new Date(selectedDate)) : [];

  // Stats for current month
  const monthLeaves = leaves.filter(leave => {
    const startDate = new Date(leave.startDate);
    return startDate.getMonth() === currentDate.getMonth() && 
           startDate.getFullYear() === currentDate.getFullYear();
  });

  const monthStats = {
    total: monthLeaves.length,
    pending: monthLeaves.filter(l => l.status === 'pending').length,
    approved: monthLeaves.filter(l => l.status === 'approved').length,
    rejected: monthLeaves.filter(l => l.status === 'rejected').length
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <CalendarDays className="w-7 h-7 text-indigo-600" />
              Leave Calendar
            </h2>
            <p className="text-gray-500 mt-1">View and manage leave requests on the calendar</p>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={goToToday}
              className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition"
            >
              Today
            </button>
            <div className="flex items-center bg-gray-100 rounded-lg">
              <button
                onClick={() => setViewMode('month')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                  viewMode === 'month' ? 'bg-white text-gray-900 shadow' : 'text-gray-600'
                }`}
              >
                Month
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                  viewMode === 'week' ? 'bg-white text-gray-900 shadow' : 'text-gray-600'
                }`}
              >
                Week
              </button>
            </div>
          </div>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigateMonth(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          
          <h3 className="text-xl font-semibold text-gray-900">
            {months[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          
          <button
            onClick={() => navigateMonth(1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Month Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <div className="bg-gray-50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-gray-900">{monthStats.total}</p>
            <p className="text-xs text-gray-500">Total Leaves</p>
          </div>
          <div className="bg-amber-50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-amber-600">{monthStats.pending}</p>
            <p className="text-xs text-gray-500">Pending</p>
          </div>
          <div className="bg-emerald-50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-emerald-600">{monthStats.approved}</p>
            <p className="text-xs text-gray-500">Approved</p>
          </div>
          <div className="bg-red-50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-red-600">{monthStats.rejected}</p>
            <p className="text-xs text-gray-500">Rejected</p>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          {/* Day Headers */}
          <div className="grid grid-cols-7 bg-gray-50">
            {days.map(day => (
              <div key={day} className="py-3 text-center text-sm font-semibold text-gray-600 border-b border-gray-200">
                {day}
              </div>
            ))}
          </div>
          
          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {calendarDays.map((dayInfo, index) => {
              const dayLeaves = getLeavesForDate(new Date(dayInfo.date));
              const hasLeaves = dayLeaves.length > 0;
              
              return (
                <div
                  key={index}
                  onClick={() => setSelectedDate(dayInfo.date)}
                  className={`min-h-[100px] p-2 border-b border-r border-gray-100 cursor-pointer transition hover:bg-gray-50 ${
                    !dayInfo.isCurrentMonth ? 'bg-gray-50/50' : 'bg-white'
                  } ${isSelected(dayInfo.date) ? 'ring-2 ring-inset ring-indigo-500 bg-indigo-50/50' : ''}`}
                >
                  <div className={`text-sm font-medium mb-1 ${
                    !dayInfo.isCurrentMonth ? 'text-gray-400' : 
                    isToday(dayInfo.date) ? 'w-7 h-7 bg-indigo-600 text-white rounded-full flex items-center justify-center' : 
                    'text-gray-700'
                  }`}>
                    {dayInfo.day}
                  </div>
                  
                  {hasLeaves && (
                    <div className="space-y-1">
                      {dayLeaves.slice(0, 2).map((leave, idx) => (
                        <div
                          key={idx}
                          onClick={(e) => {
                            e.stopPropagation();
                            onLeaveClick(leave);
                          }}
                          className={`text-xs px-2 py-1 rounded-md truncate cursor-pointer hover:opacity-80 transition ${
                            leave.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                            leave.status === 'rejected' ? 'bg-red-100 text-red-700' :
                            'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {leave.student?.name?.split(' ')[0] || 'Student'}
                        </div>
                      ))}
                      {dayLeaves.length > 2 && (
                        <div className="text-xs text-gray-500 font-medium pl-2">
                          +{dayLeaves.length - 2} more
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <span className="text-sm text-gray-600">Pending</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-sm text-gray-600">Approved</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-sm text-gray-600">Rejected</span>
          </div>
        </div>
      </div>

      {/* Selected Date Details */}
      {selectedDate && (
        <div className="bg-white rounded-xl shadow-lg p-6 animate-fadeIn">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {selectedDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </h3>
            <button
              onClick={() => setSelectedDate(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>

          {selectedDateLeaves.length === 0 ? (
            <div className="text-center py-8">
              <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No leave requests on this date</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDateLeaves.map((leave, idx) => (
                <div
                  key={idx}
                  onClick={() => onLeaveClick(leave)}
                  className={`p-4 rounded-lg border cursor-pointer hover:shadow-md transition ${getStatusBgColor(leave.status)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-gray-600">
                          {leave.student?.name?.charAt(0).toUpperCase() || 'S'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{leave.student?.name || 'Student'}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      leave.status === 'approved' ? 'bg-emerald-500 text-white' :
                      leave.status === 'rejected' ? 'bg-red-500 text-white' :
                      'bg-amber-500 text-white'
                    }`}>
                      {leave.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-gray-600 line-clamp-2">{leave.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [stats, setStats] = useState({ total: 0, approved: 0, rejected: 0, pending: 0 });
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [allLeaves, setAllLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [reviewModal, setReviewModal] = useState(null);
  const [comment, setComment] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false);

  // NEW FEATURE STATES
  const [mainTab, setMainTab] = useState('overview'); // overview, calendar, students, analytics, audit, quiz
  const [selectedLeaves, setSelectedLeaves] = useState([]); // For bulk actions
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterStudent, setFilterStudent] = useState('all');
  const [sortBy, setSortBy] = useState('recent'); // recent, oldest, duration, priority
  const [showTemplates, setShowTemplates] = useState(false);
  const [customTemplates, setCustomTemplates] = useState([]);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [priorityMode, setPriorityMode] = useState(false); // Focus mode
  const [auditLogs, setAuditLogs] = useState([]);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  // Real-time notifications hook
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    clearAll: clearNotifications,
    refresh: refreshNotifications
  } = useNotifications('teacher', 30000); // Poll every 30 seconds

  const API_URL = 'http://localhost:5000/api';

  // Keyboard shortcuts
  const shortcuts = getTeacherShortcuts({
    onCloseModal: () => { setReviewModal(null); setShowShortcutsModal(false); },
    onToggleDarkMode: toggleDarkMode,
    onShowHelp: () => setShowShortcutsModal(true),
    onNavigateTab: (tabNum) => {
      const tabs = ['overview', 'calendar', 'students', 'analytics', 'audit', 'quiz'];
      if (tabs[tabNum - 1]) setMainTab(tabs[tabNum - 1]);
    },
    onSearch: () => {
      setMainTab('students');
      setTimeout(() => document.querySelector('input[placeholder*="Search"]')?.focus(), 100);
    },
    onApproveSelected: () => {
      if (pendingLeaves.length > 0 && !reviewModal) {
        setReviewModal(pendingLeaves[0]);
      }
    }
  });
  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, pendingRes, allRes] = await Promise.all([
        axios.get(`${API_URL}/leave/teacher/stats`, { headers }),
        axios.get(`${API_URL}/leave/pending`, { headers }),
        axios.get(`${API_URL}/leave/all`, { headers })
      ]);

      setStats(statsRes.data.data);
      setPendingLeaves(pendingRes.data.data);
      setAllLeaves(allRes.data.data);
      
      // Load default templates if not set
      if (customTemplates.length === 0) {
        setCustomTemplates([
          { id: 1, name: 'Approve - Enjoy', text: 'Approved. Enjoy your time off!' },
          { id: 2, name: 'Approve - Get Well', text: 'Approved. Get well soon!' },
          { id: 3, name: 'Reject - Peak Season', text: 'Rejected. This is our peak season.' },
          { id: 4, name: 'Reject - Short Notice', text: 'Rejected. Insufficient notice provided.' },
          { id: 5, name: 'Pending - Info Needed', text: 'Please provide more information.' }
        ]);
      }
    } catch (error) {
      toast.error('Failed to load data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // FEATURE: Bulk Actions
  const handleSelectLeave = (leaveId) => {
    setSelectedLeaves(prev => 
      prev.includes(leaveId) 
        ? prev.filter(id => id !== leaveId)
        : [...prev, leaveId]
    );
  };

  const handleSelectAll = () => {
    if (selectedLeaves.length === getFilteredLeaves().length) {
      setSelectedLeaves([]);
    } else {
      setSelectedLeaves(getFilteredLeaves().map(l => l._id));
    }
  };

  const handleBulkAction = async (status) => {
    if (selectedLeaves.length === 0) {
      toast.error('Please select at least one leave request');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const promises = selectedLeaves.map(leaveId =>
        axios.put(`${API_URL}/leave/${leaveId}/review`,
          { status, comment: `Bulk ${status}` },
          { headers: { Authorization: `Bearer ${token}` } }
        )
      );

      await Promise.all(promises);
      toast.success(`${selectedLeaves.length} requests ${status}!`);
      setSelectedLeaves([]);
      fetchData();
    } catch (error) {
      toast.error('Failed to process bulk action');
    }
  };

  // FEATURE: Priority Calculation
  const getPriority = (leave) => {
    const now = new Date();
    const submitted = new Date(leave.createdAt);
    const hoursOld = (now - submitted) / (1000 * 60 * 60);
    const duration = leave.numberOfDays || 1;
    
    // High priority: Urgent (>48hrs old) or emergency or short duration
    if (hoursOld > 48 || duration <= 1 || leave.reason.toLowerCase().includes('emergency')) {
      return { level: 'high', color: 'red', icon: '🔴' };
    }
    // Medium priority: 24-48 hrs old or 2-3 days duration
    if (hoursOld > 24 || duration <= 3) {
      return { level: 'medium', color: 'yellow', icon: '🟡' };
    }
    // Low priority: Recent and longer duration
    return { level: 'low', color: 'green', icon: '🟢' };
  };

  // FEATURE: Filtered and Sorted Leaves
  const getFilteredLeaves = () => {
    let filtered = activeTab === 'pending' ? pendingLeaves : allLeaves;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(leave =>
        leave.student?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        leave.reason?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(leave => leave.status === filterStatus);
    }

    // Apply student filter
    if (filterStudent !== 'all') {
      filtered = filtered.filter(leave => leave.student?._id === filterStudent);
    }

    // Apply priority mode
    if (priorityMode) {
      filtered = filtered.filter(leave => getPriority(leave).level === 'high');
    }

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'recent':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'duration':
          return (b.numberOfDays || 0) - (a.numberOfDays || 0);
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[getPriority(b).level] - priorityOrder[getPriority(a).level];
        default:
          return 0;
      }
    });

    return filtered;
  };

  // FEATURE: Get unique students for filter
  const getUniqueStudents = () => {
    const students = new Map();
    allLeaves.forEach(leave => {
      if (leave.student && !students.has(leave.student._id)) {
        students.set(leave.student._id, leave.student);
      }
    });
    return Array.from(students.values());
  };

  const handleReview = async (leaveId, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/leave/${leaveId}/review`, 
        { status, comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(`Leave request ${status}!`);
      setReviewModal(null);
      setComment('');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to review leave request');
    }
  };

  const openReviewModal = (leave) => {
    setReviewModal(leave);
    setComment('');
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700'
    };
    return `px-3 py-1 rounded-full text-sm font-medium ${styles[status]}`;
  };

  // Calculate analytics
  const getAnalytics = () => {
    const totalRequests = allLeaves.length;
    const approvalRate = totalRequests > 0 ? ((stats.approved / totalRequests) * 100).toFixed(1) : 0;
    const avgResponseTime = '2.3'; // Mock data - can be calculated from real data
    const activeStudents = new Set(allLeaves.map(l => l.student?._id)).size;
    
    return {
      totalRequests,
      approvalRate,
      avgResponseTime,
      activeStudents
    };
  };

  // Get student performance data (mock for now, can be real)
  const getStudentPerformance = (studentId) => {
    const studentLeaves = allLeaves.filter(l => l.student?._id === studentId);
    const approved = studentLeaves.filter(l => l.status === 'approved').length;
    const total = studentLeaves.length;
    const approvalRate = total > 0 ? ((approved / total) * 100).toFixed(0) : 0;
    
    return {
      totalLeaves: total,
      approved,
      rejected: studentLeaves.filter(l => l.status === 'rejected').length,
      pending: studentLeaves.filter(l => l.status === 'pending').length,
      approvalRate,
      lastLeave: studentLeaves[0]?.createdAt
    };
  };

  // FEATURE: Get monthly trends data
  const getMonthlyTrends = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    return months.map((month, index) => {
      const monthLeaves = allLeaves.filter(leave => {
        const date = new Date(leave.createdAt);
        return date.getMonth() === index && date.getFullYear() === currentYear;
      });
      
      return {
        month,
        total: monthLeaves.length,
        approved: monthLeaves.filter(l => l.status === 'approved').length,
        rejected: monthLeaves.filter(l => l.status === 'rejected').length,
        pending: monthLeaves.filter(l => l.status === 'pending').length
      };
    });
  };

  // FEATURE: Get most common leave reasons
  const getCommonReasons = () => {
    const reasonCount = {};
    allLeaves.forEach(leave => {
      const reason = leave.reason || 'Other';
      reasonCount[reason] = (reasonCount[reason] || 0) + 1;
    });
    
    return Object.entries(reasonCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([reason, count]) => ({ reason, count }));
  };

  // FEATURE: Apply template to comment
  const applyTemplate = (template) => {
    setComment(template.text);
    setShowTemplates(false);
  };

  if (loading) {
    return <DashboardSkeleton isDarkMode={isDarkMode} />;
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Top Navigation Bar */}
      <div className={`shadow-sm border-b transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-green-900' : 'bg-green-100'}`}>
                <Users className={`w-6 h-6 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
              </div>
              <div>
                <h1 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Teacher Portal</h1>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Welcome, {user?.name}!</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-lg transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-gray-700 hover:bg-gray-600 text-yellow-400' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* Priority Mode Toggle */}
              {stats.pending > 0 && (
                <button
                  onClick={() => setPriorityMode(!priorityMode)}
                  className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg transition ${
                    priorityMode
                      ? 'bg-red-100 text-red-700 border border-red-300'
                      : isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Flame className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {priorityMode ? 'Focus Mode ON' : 'Focus Mode'}
                  </span>
                </button>
              )}

              {/* Pending Count Badge */}
              <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg ${isDarkMode ? 'bg-yellow-900 text-yellow-400' : 'bg-yellow-100 text-yellow-700'}`}>
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">{stats.pending} Pending</span>
              </div>

              {/* Enhanced Notification Center */}
              <div className="relative">
                <button
                  onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                  className={`p-2 rounded-lg relative ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                >
                  <Bell className={`w-5 h-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotificationsDropdown && (
                  <NotificationDropdown
                    notifications={notifications}
                    unreadCount={unreadCount}
                    onMarkAsRead={markAsRead}
                    onMarkAllAsRead={markAllAsRead}
                    onClearAll={clearNotifications}
                    onClose={() => setShowNotificationsDropdown(false)}
                    isDarkMode={isDarkMode}
                    role="teacher"
                  />
                )}
              </div>

              {/* Logout Button */}
              <button
                onClick={logout}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition text-sm"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-3 sm:p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          
          {/* Main Tab Navigation */}
          <div className="mb-6 border-b border-gray-200 overflow-x-auto">
            <div className="flex gap-4 min-w-max">
              <button
                onClick={() => setMainTab('overview')}
                className={`pb-3 px-2 font-medium transition flex items-center gap-2 ${
                  mainTab === 'overview'
                    ? 'border-b-2 border-green-600 text-green-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Home className="w-4 h-4" />
                Overview
              </button>
              <button
                onClick={() => setMainTab('calendar')}
                className={`pb-3 px-2 font-medium transition flex items-center gap-2 ${
                  mainTab === 'calendar'
                    ? 'border-b-2 border-green-600 text-green-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <CalendarDays className="w-4 h-4" />
                Calendar
              </button>
              <button
                onClick={() => setMainTab('students')}
                className={`pb-3 px-2 font-medium transition flex items-center gap-2 ${
                  mainTab === 'students'
                    ? 'border-b-2 border-green-600 text-green-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Users className="w-4 h-4" />
                Students
              </button>
              <button
                onClick={() => setMainTab('analytics')}
                className={`pb-3 px-2 font-medium transition flex items-center gap-2 ${
                  mainTab === 'analytics'
                    ? 'border-b-2 border-green-600 text-green-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Analytics
              </button>
              <button
                onClick={() => setMainTab('audit')}
                className={`pb-3 px-2 font-medium transition flex items-center gap-2 ${
                  mainTab === 'audit'
                    ? 'border-b-2 border-green-600 text-green-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <History className="w-4 h-4" />
                Audit Log
              </button>
              <button
                onClick={() => setMainTab('quiz')}
                className={`pb-3 px-2 font-medium transition flex items-center gap-2 ${
                  mainTab === 'quiz'
                    ? 'border-b-2 border-green-600 text-green-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Quiz/Tests
              </button>
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {mainTab === 'overview' && (
            <div>
              {/* Welcome Hero Section */}
              <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-8 text-white shadow-2xl">
                <div className="absolute inset-0 bg-black opacity-10"></div>
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-10 rounded-full"></div>
                <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white opacity-10 rounded-full"></div>
                <div className="relative z-10">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                      <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                        Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]}! 👋
                      </h1>
                      <p className="text-emerald-100 text-lg">
                        You have <span className="font-bold text-white">{stats.pending}</span> pending requests to review today.
                      </p>
                    </div>
                    <div className="mt-4 md:mt-0 flex gap-3">
                      <button
                        onClick={() => setShowAnalytics(!showAnalytics)}
                        className="flex items-center gap-2 px-5 py-3 bg-white text-emerald-600 rounded-xl font-semibold hover:bg-emerald-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                      >
                        <TrendingUp className="w-5 h-5" />
                        {showAnalytics ? 'Hide' : 'Show'} Analytics
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Analytics Panel - Enhanced */}
        {showAnalytics && (
          <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 rounded-2xl p-6 mb-8 border border-indigo-100 shadow-lg">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Award className="w-6 h-6 text-indigo-600" />
              </div>
              Performance Analytics
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <p className="text-gray-600 text-sm font-medium">Approval Rate</p>
                </div>
                <p className="text-3xl font-bold text-gray-900">{getAnalytics().approvalRate}%</p>
                <p className="text-xs text-gray-500 mt-1">Overall approval</p>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <p className="text-gray-600 text-sm font-medium">Avg Response</p>
                </div>
                <p className="text-3xl font-bold text-gray-900">{getAnalytics().avgResponseTime}</p>
                <p className="text-xs text-gray-500 mt-1">Days to review</p>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Users className="w-5 h-5 text-purple-600" />
                  </div>
                  <p className="text-gray-600 text-sm font-medium">Active Students</p>
                </div>
                <p className="text-3xl font-bold text-gray-900">{getAnalytics().activeStudents}</p>
                <p className="text-xs text-gray-500 mt-1">Unique requests</p>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <FileText className="w-5 h-5 text-orange-600" />
                  </div>
                  <p className="text-gray-600 text-sm font-medium">This Month</p>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-xs text-gray-500 mt-1">Total requests</p>
              </div>
            </div>
          </div>
        )}

        {/* Statistics Cards - Modern Design */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          {/* Total Requests */}
          <div className="group relative bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-100 to-transparent rounded-bl-full opacity-60"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform duration-300">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">Total</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500 mt-1">All Requests</p>
            </div>
          </div>

          {/* Pending */}
          <div className="group relative bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-100 to-transparent rounded-bl-full opacity-60"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-200 group-hover:scale-110 transition-transform duration-300 animate-pulse">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">Action Needed</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
              <p className="text-sm text-gray-500 mt-1">Pending Review</p>
            </div>
          </div>

          {/* Approved */}
          <div className="group relative bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-100 to-transparent rounded-bl-full opacity-60"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-200 group-hover:scale-110 transition-transform duration-300">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">✓ Done</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.approved}</p>
              <p className="text-sm text-gray-500 mt-1">Approved</p>
            </div>
          </div>

          {/* Rejected */}
          <div className="group relative bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-red-100 to-transparent rounded-bl-full opacity-60"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg shadow-red-200 group-hover:scale-110 transition-transform duration-300">
                  <XCircle className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">Declined</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.rejected}</p>
              <p className="text-sm text-gray-500 mt-1">Rejected</p>
            </div>
          </div>
        </div>

        {/* FEATURE: Advanced Filters & Search + Bulk Actions - Enhanced */}
        <div className="bg-white rounded-2xl shadow-lg p-5 mb-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by student or reason..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm bg-gray-50 hover:bg-white transition-colors"
              />
            </div>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm bg-gray-50 hover:bg-white transition-colors"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            {/* Student Filter */}
            <select
              value={filterStudent}
              onChange={(e) => setFilterStudent(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
            >
              <option value="all">All Students</option>
              {getUniqueStudents().map(student => (
                <option key={student._id} value={student._id}>
                  {student.name}
                </option>
              ))}
            </select>

            {/* Sort By */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
            >
              <option value="recent">Most Recent</option>
              <option value="oldest">Oldest First</option>
              <option value="duration">By Duration</option>
              <option value="priority">By Priority</option>
            </select>
          </div>

          {/* Bulk Actions Bar */}
          {selectedLeaves.length > 0 && (
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
              <span className="text-sm font-medium text-blue-900">
                {selectedLeaves.length} selected
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleBulkAction('approved')}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Bulk Approve
                </button>
                <button
                  onClick={() => handleBulkAction('rejected')}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm flex items-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Bulk Reject
                </button>
                <button
                  onClick={() => setSelectedLeaves([])}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Filter Summary */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Filter className="w-4 h-4" />
              <span>
                Showing {getFilteredLeaves().length} of {activeTab === 'pending' ? pendingLeaves.length : allLeaves.length} requests
              </span>
              {priorityMode && (
                <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">
                  High Priority Only
                </span>
              )}
            </div>
            {(searchQuery || filterStatus !== 'all' || filterStudent !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilterStatus('all');
                  setFilterStudent('all');
                }}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-4 sm:mb-6 border-b border-gray-200 overflow-x-auto">
          <div className="flex gap-2 sm:gap-4 min-w-max">
            <button
              onClick={() => setActiveTab('pending')}
              className={`pb-3 sm:pb-4 px-3 sm:px-4 font-medium transition-colors whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'pending'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Pending ({pendingLeaves.length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`pb-3 sm:pb-4 px-3 sm:px-4 font-medium transition-colors whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'all'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              All Requests ({allLeaves.length})
            </button>
          </div>
        </div>

        {/* Pending Requests */}
        {activeTab === 'pending' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">Pending Leave Requests</h2>
              {getFilteredLeaves().length > 0 && (
                <button
                  onClick={handleSelectAll}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    checked={selectedLeaves.length === getFilteredLeaves().length && getFilteredLeaves().length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  Select All
                </button>
              )}
            </div>

            {pendingLeaves.length === 0 ? (
              <div className="p-6 sm:p-8 text-center text-gray-500">
                <Clock className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-gray-300" />
                <p className="text-sm sm:text-base">No pending leave requests.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {getFilteredLeaves().map((leave) => {
                  const priority = getPriority(leave);
                  return (
                    <div key={leave._id} className="p-4 sm:p-6 hover:bg-gray-50 transition">
                      <div className="flex items-start gap-4">
                        {/* Checkbox for Bulk Selection */}
                        <input
                          type="checkbox"
                          checked={selectedLeaves.includes(leave._id)}
                          onChange={() => handleSelectLeave(leave._id)}
                          className="mt-1 w-5 h-5 text-green-600 rounded border-gray-300 focus:ring-green-500"
                        />

                        <div className="flex-1">
                          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                            <div className="flex-1">
                              {/* Priority Indicator */}
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-lg">{priority.icon}</span>
                                <span className={`text-xs font-semibold px-2 py-1 rounded ${
                                  priority.level === 'high' ? 'bg-red-100 text-red-700' :
                                  priority.level === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                  'bg-green-100 text-green-700'
                                }`}>
                                  {priority.level.toUpperCase()} PRIORITY
                                </span>
                              </div>

                              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                                <User className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 flex-shrink-0" />
                                <div>
                                  <p className="font-semibold text-gray-900 text-sm sm:text-base">{leave.student?.name}</p>
                                  <p className="text-xs sm:text-sm text-gray-500">
                                    {leave.student?.studentId} • {leave.student?.department}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 mb-2">
                                <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                <p className="text-xs sm:text-sm text-gray-700">
                                  {new Date(leave.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(leave.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                  <span className="text-gray-500 ml-2">({leave.numberOfDays} days)</span>
                                </p>
                              </div>

                              <div className="bg-gray-50 rounded-lg p-2 sm:p-3 mb-2 sm:mb-3">
                                <p className="text-xs sm:text-sm text-gray-700">
                                  <strong>Reason:</strong> {leave.reason}
                                </p>
                              </div>

                              <p className="text-xs text-gray-500">
                                Submitted {new Date(leave.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                              </p>
                            </div>

                            <div className="flex sm:flex-row gap-2 sm:ml-4">
                              <button
                                onClick={() => openReviewModal(leave)}
                                className="flex-1 sm:flex-none px-3 sm:px-4 py-1.5 sm:py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-xs sm:text-sm font-medium"
                              >
                                Review
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* All Requests */}
        {activeTab === 'all' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">All Leave Requests</h2>
            </div>

            {allLeaves.length === 0 ? (
              <div className="p-6 sm:p-8 text-center text-gray-500">
                <FileText className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-gray-300" />
                <p className="text-sm sm:text-base">No leave requests found.</p>
              </div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="block lg:hidden divide-y divide-gray-200">
                  {allLeaves.map((leave) => (
                    <div key={leave._id} className="p-4 hover:bg-gray-50">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{leave.student?.name}</p>
                          <p className="text-xs text-gray-500">{leave.student?.studentId}</p>
                        </div>
                        <span className={`${getStatusBadge(leave.status)} text-xs px-2 py-0.5`}>
                          {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600 mb-1">
                        {new Date(leave.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(leave.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ({leave.numberOfDays} days)
                      </div>
                      <p className="text-xs text-gray-700 line-clamp-2">{leave.reason}</p>
                      {leave.approvedBy && (
                        <p className="text-xs text-gray-500 mt-1">By: {leave.approvedBy?.name}</p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Student
                        </th>
                        <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Dates
                        </th>
                        <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Reason
                        </th>
                        <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Status
                        </th>
                        <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Reviewed By
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {allLeaves.map((leave) => (
                        <tr key={leave._id} className="hover:bg-gray-50">
                          <td className="px-4 lg:px-6 py-4">
                            <div className="text-sm">
                              <p className="font-medium text-gray-900">{leave.student?.name}</p>
                              <p className="text-gray-500">{leave.student?.studentId}</p>
                            </div>
                          </td>
                          <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                            </div>
                            <div className="text-xs text-gray-500">{leave.numberOfDays} day(s)</div>
                          </td>
                          <td className="px-4 lg:px-6 py-4">
                            <div className="text-sm text-gray-900 max-w-xs truncate">
                              {leave.reason}
                            </div>
                          </td>
                          <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                            <span className={getStatusBadge(leave.status)}>
                              {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-4 lg:px-6 py-4">
                            <div className="text-sm text-gray-600">
                              {leave.approvedBy?.name || '-'}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* Review Modal */}
        {reviewModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-t-xl">
                <h3 className="text-xl font-bold">Review Leave Request</h3>
                <p className="text-blue-100 text-sm mt-1">Evaluate and provide feedback</p>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Student Info Card */}
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 p-3 rounded-full">
                        <User className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-lg">{reviewModal.student?.name}</p>
                        <p className="text-sm text-gray-600">{reviewModal.student?.email}</p>
                        {reviewModal.student?.studentId && (
                          <p className="text-xs text-gray-500 mt-1">ID: {reviewModal.student.studentId}</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedStudent(reviewModal.student)}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                    >
                      <TrendingUp className="w-4 h-4" />
                      View Performance
                    </button>
                  </div>
                </div>

                {/* Student Performance Quick View */}
                {selectedStudent && selectedStudent._id === reviewModal.student?._id && (
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Award className="w-5 h-5 text-blue-600" />
                      Student Performance History
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="bg-white rounded p-3">
                        <p className="text-xs text-gray-600">Total Leaves</p>
                        <p className="text-2xl font-bold text-gray-900">{getStudentPerformance(selectedStudent._id).totalLeaves}</p>
                      </div>
                      <div className="bg-white rounded p-3">
                        <p className="text-xs text-gray-600">Approved</p>
                        <p className="text-2xl font-bold text-green-600">{getStudentPerformance(selectedStudent._id).approved}</p>
                      </div>
                      <div className="bg-white rounded p-3">
                        <p className="text-xs text-gray-600">Rejected</p>
                        <p className="text-2xl font-bold text-red-600">{getStudentPerformance(selectedStudent._id).rejected}</p>
                      </div>
                      <div className="bg-white rounded p-3">
                        <p className="text-xs text-gray-600">Approval Rate</p>
                        <p className="text-2xl font-bold text-blue-600">{getStudentPerformance(selectedStudent._id).approvalRate}%</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedStudent(null)}
                      className="mt-3 text-sm text-blue-600 hover:text-blue-700"
                    >
                      Hide Performance
                    </button>
                  </div>
                )}

                {/* Leave Details */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <p className="text-sm font-medium text-gray-700">Start Date</p>
                      </div>
                      <p className="text-lg font-semibold text-gray-900">
                        {new Date(reviewModal.startDate).toLocaleDateString('en-US', { 
                          month: 'short', day: 'numeric', year: 'numeric' 
                        })}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <p className="text-sm font-medium text-gray-700">End Date</p>
                      </div>
                      <p className="text-lg font-semibold text-gray-900">
                        {new Date(reviewModal.endDate).toLocaleDateString('en-US', { 
                          month: 'short', day: 'numeric', year: 'numeric' 
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Duration</p>
                    <p className="text-2xl font-bold text-blue-600">{reviewModal.numberOfDays} Day(s)</p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Reason for Leave</p>
                    <p className="text-base text-gray-900 leading-relaxed">{reviewModal.reason}</p>
                  </div>
                </div>

                {/* Comment Section */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <MessageSquare className="w-5 h-5 text-blue-600" />
                      Your Comment / Feedback
                      <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    {/* Quick Templates Button */}
                    <button
                      onClick={() => setShowTemplates(!showTemplates)}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                    >
                      <BookOpen className="w-4 h-4" />
                      Use Template
                    </button>
                  </div>

                  {/* Templates Dropdown */}
                  {showTemplates && (
                    <div className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-xs font-semibold text-gray-700 mb-2">Quick Templates:</p>
                      <div className="space-y-1">
                        {customTemplates.map(template => (
                          <button
                            key={template.id}
                            onClick={() => applyTemplate(template)}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-white rounded transition"
                          >
                            <span className="font-medium text-gray-900">{template.name}:</span>
                            <span className="text-gray-600 ml-2">{template.text}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    rows="4"
                    placeholder="Add your comments or feedback for the student..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleReview(reviewModal._id, 'approved')}
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Approve Leave
                  </button>
                  <button
                    onClick={() => handleReview(reviewModal._id, 'rejected')}
                    className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    <XCircle className="w-5 h-5" />
                    Reject Leave
                  </button>
                  <button
                    onClick={() => {
                      setReviewModal(null);
                      setComment('');
                      setSelectedStudent(null);
                    }}
                    className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        </div>
        )}

          {/* CALENDAR TAB */}
          {mainTab === 'calendar' && (
            <CalendarView leaves={allLeaves} onLeaveClick={(leave) => setReviewModal(leave)} />
          )}

          {/* STUDENTS TAB */}
          {mainTab === 'students' && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Users className="w-6 h-6 text-green-600" />
                Student Directory
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {getUniqueStudents().map(student => {
                  const perf = getStudentPerformance(student._id);
                  return (
                    <div key={student._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="text-lg font-bold text-green-700">
                            {student.name?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{student.name}</p>
                          <p className="text-sm text-gray-500">{student.email}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-gray-50 p-2 rounded">
                          <p className="text-gray-600 text-xs">Total Leaves</p>
                          <p className="font-bold text-gray-900">{perf.totalLeaves}</p>
                        </div>
                        <div className="bg-green-50 p-2 rounded">
                          <p className="text-gray-600 text-xs">Approval Rate</p>
                          <p className="font-bold text-green-600">{perf.approvalRate}%</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ANALYTICS TAB */}
          {mainTab === 'analytics' && (
            <div className="space-y-6">
              <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                <BarChart3 className="w-6 h-6 text-green-500" />
                Advanced Analytics
              </h2>
              
              {/* Full Analytics Dashboard */}
              <AnalyticsDashboard stats={stats} leaves={allLeaves} isDarkMode={isDarkMode} />
              
              {/* Common Reasons */}
              <div className={`rounded-xl shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                <h3 className={`font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Most Common Leave Reasons</h3>
                <div className="space-y-3">
                  {getCommonReasons().map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{item.reason}</span>
                      <div className="flex items-center gap-3">
                        <div className={`w-48 rounded-full h-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                          <div
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${(item.count / allLeaves.length) * 100}%` }}
                          ></div>
                        </div>
                        <span className={`font-semibold w-12 text-right ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{item.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Monthly Trends */}
              <div className={`rounded-xl shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                <h3 className={`font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Monthly Trends (Current Year)</h3>
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {getMonthlyTrends().map((monthData, idx) => (
                    <div key={idx} className={`text-center p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <p className={`text-xs font-semibold mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{monthData.month}</p>
                      <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{monthData.total}</p>
                      <div className="mt-2 text-xs space-y-1">
                        <p className="text-green-500">✓ {monthData.approved}</p>
                        <p className="text-red-500">✗ {monthData.rejected}</p>
                        <p className="text-yellow-500">⏰ {monthData.pending}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AUDIT LOG TAB */}
          {mainTab === 'audit' && (
            <div className={`rounded-xl shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <h2 className={`text-2xl font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  <History className="w-6 h-6 text-green-500" />
                  Audit Trail & History
                </h2>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      exportToPDF(allLeaves, 'Leave Audit Report', user?.name);
                      toast.success('PDF exported successfully!');
                    }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition ${
                      isDarkMode ? 'bg-red-900/50 text-red-400 hover:bg-red-900' : 'bg-red-50 text-red-600 hover:bg-red-100'
                    }`}
                  >
                    <Download className="w-4 h-4" />
                    PDF
                  </button>
                  <button 
                    onClick={() => {
                      exportToExcel(allLeaves, 'Leave Audit Report');
                      toast.success('Excel exported successfully!');
                    }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition ${
                      isDarkMode ? 'bg-green-900/50 text-green-400 hover:bg-green-900' : 'bg-green-50 text-green-600 hover:bg-green-100'
                    }`}
                  >
                    <Download className="w-4 h-4" />
                    Excel
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {allLeaves.filter(l => l.status !== 'pending').slice(0, 20).map(leave => (
                  <div key={leave._id} className={`border-l-4 pl-4 py-2 ${
                    leave.status === 'approved' ? 'border-green-500' : 'border-red-500'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {leave.status === 'approved' ? '✅ Approved' : '❌ Rejected'} - {leave.student?.name}
                        </p>
                        <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                        </p>
                        {leave.teacherComment && (
                          <p className={`text-sm italic mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>"{leave.teacherComment}"</p>
                        )}
                      </div>
                      <span className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                        {new Date(leave.updatedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* QUIZ/TEST MANAGEMENT TAB */}
          {mainTab === 'quiz' && (
            <TestManagement darkMode={isDarkMode} />
          )}

        </div>
      </div>

      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        isOpen={showShortcutsModal}
        onClose={() => setShowShortcutsModal(false)}
        isDarkMode={isDarkMode}
        role="teacher"
      />

      {/* Keyboard Shortcuts Hint Button - Desktop Only */}
      <button
        onClick={() => setShowShortcutsModal(true)}
        className="hidden md:flex fixed bottom-4 right-4 items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-lg border border-gray-200 dark:border-gray-700"
        title="Keyboard Shortcuts"
      >
        <Keyboard className="w-4 h-4" />
        <span>Press <kbd className="px-1.5 py-0.5 bg-white dark:bg-gray-900 rounded text-xs font-mono">?</kbd> for shortcuts</span>
      </button>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={mainTab}
        setActiveTab={setMainTab}
        isDarkMode={isDarkMode}
        pendingCount={stats.pending}
        role="teacher"
      />
      
      {/* Add padding at bottom for mobile nav */}
      <div className="h-16 md:hidden" />
    </div>
  );
};

export default TeacherDashboard;
