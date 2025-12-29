import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  FileText, CheckCircle, XCircle, Clock, Calendar, Plus, 
  LogOut, User, Bell, TrendingUp, Award,
  Download, Search, Settings, Edit, Lock, Camera,
  Lightbulb, CalendarDays, Target, Zap, Sun, Moon,
  ChevronRight, Activity, Home, ChevronLeft, Keyboard
} from 'lucide-react';
import { StatusPieChart, MonthlyTrendChart, WeeklyActivityChart } from '../../components/AnalyticsDashboard';
import { exportToPDF, exportToExcel } from '../../utils/exportUtils';
import { DashboardSkeleton } from '../../components/Skeletons';
import MobileBottomNav from '../../components/MobileBottomNav';
import { useKeyboardShortcuts, getStudentShortcuts, KeyboardShortcutsModal } from '../../hooks/useKeyboardShortcuts';
import { useNotifications, NotificationDropdown } from '../../hooks/useNotifications';
import { LeaveTemplatesModal, QuickTemplatePicker } from '../../components/LeaveTemplates';
import { AdvancedFilters } from '../../components/AdvancedFilters';
import PendingTests from '../../components/test/PendingTests';

// StudentCalendarView Component - Interactive calendar for students
const StudentCalendarView = ({ leaves }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                  'July', 'August', 'September', 'October', 'November', 'December'];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();

  const getLeaveForDate = (date) => {
    return leaves.find(leave => {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return date >= start && date <= end;
    });
  };

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
  const today = new Date();

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i);
  }

  const upcomingLeaves = leaves
    .filter(l => new Date(l.startDate) >= new Date())
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
    .slice(0, 5);

  const monthLeaves = leaves.filter(l => {
    const start = new Date(l.startDate);
    return start.getMonth() === currentMonth && start.getFullYear() === currentYear;
  });

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <CalendarDays className="w-6 h-6 text-blue-600" />
          Calendar View
        </h2>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <span className="font-semibold text-gray-900 min-w-[150px] text-center">
            {months[currentMonth]} {currentYear}
          </span>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 mb-4 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-200 rounded border border-green-400"></div>
          <span className="text-sm text-gray-600">Approved</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-200 rounded border border-yellow-400"></div>
          <span className="text-sm text-gray-600">Pending</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-200 rounded border border-red-400"></div>
          <span className="text-sm text-gray-600">Rejected</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-6">
        {days.map(day => (
          <div key={day} className="text-center font-semibold text-gray-600 py-2 text-sm">
            {day}
          </div>
        ))}
        {calendarDays.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="aspect-square"></div>;
          }
          
          const date = new Date(currentYear, currentMonth, day);
          const leave = getLeaveForDate(date);
          const isToday = today.getDate() === day && 
                          today.getMonth() === currentMonth && 
                          today.getFullYear() === currentYear;
          
          let bgColor = 'bg-white hover:bg-gray-50';
          let borderColor = 'border-gray-200';
          
          if (leave) {
            if (leave.status === 'approved') {
              bgColor = 'bg-green-100';
              borderColor = 'border-green-400';
            } else if (leave.status === 'pending') {
              bgColor = 'bg-yellow-100';
              borderColor = 'border-yellow-400';
            } else if (leave.status === 'rejected') {
              bgColor = 'bg-red-100';
              borderColor = 'border-red-400';
            }
          }
          
          return (
            <div
              key={day}
              className={`aspect-square flex items-center justify-center rounded-lg border ${bgColor} ${borderColor} text-sm font-medium transition-colors cursor-pointer ${
                isToday ? 'ring-2 ring-blue-500' : ''
              }`}
              title={leave ? `${leave.reason} (${leave.status})` : ''}
            >
              {day}
            </div>
          );
        })}
      </div>

      {/* Upcoming Leaves & Month Stats */}
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Upcoming Leaves</h3>
          {upcomingLeaves.length === 0 ? (
            <p className="text-gray-500 text-sm">No upcoming leaves</p>
          ) : (
            <div className="space-y-2">
              {upcomingLeaves.map(leave => (
                <div key={leave._id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{leave.reason}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      leave.status === 'approved' ? 'bg-green-100 text-green-700' :
                      leave.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {leave.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3">This Month</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-blue-600">{monthLeaves.length}</p>
              <p className="text-xs text-gray-600">Total</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-yellow-600">
                {monthLeaves.filter(l => l.status === 'pending').length}
              </p>
              <p className="text-xs text-gray-600">Pending</p>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-green-600">
                {monthLeaves.filter(l => l.status === 'approved').length}
              </p>
              <p className="text-xs text-gray-600">Approved</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [stats, setStats] = useState({ total: 0, approved: 0, rejected: 0, pending: 0 });
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Attendance tracking state
  const [attendanceStats, setAttendanceStats] = useState({
    totalDays: 0,
    presentDays: 0,
    absentDays: 0,
    leaveDays: 0,
    attendancePercentage: 0
  });
  
  // Real-time notifications hook
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    clearAll: clearNotifications 
  } = useNotifications('student', 30000); // Poll every 30 seconds
  
  // New feature states
  const [activeTab, setActiveTab] = useState('overview'); // overview, calendar, history, profile, planner
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showQuickActions, setShowQuickActions] = useState(false);
  
  const [formData, setFormData] = useState({
    reason: '',
    startDate: '',
    endDate: ''
  });
  
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [filteredLeaves, setFilteredLeaves] = useState([]);

  const API_URL = 'http://localhost:5000/api';

  // Keyboard shortcuts
  const shortcuts = getStudentShortcuts({
    onNewLeave: () => setShowForm(true),
    onCloseModal: () => { setShowForm(false); setShowShortcutsModal(false); },
    onToggleDarkMode: toggleDarkMode,
    onShowHelp: () => setShowShortcutsModal(true),
    onNavigateTab: (tabNum) => {
      const tabs = ['overview', 'calendar', 'history', 'insights', 'profile'];
      if (tabs[tabNum - 1]) setActiveTab(tabs[tabNum - 1]);
    },
    onSearch: () => {
      setActiveTab('history');
      setTimeout(() => document.querySelector('input[placeholder*="Search"]')?.focus(), 100);
    }
  });
  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, leavesRes, attendanceRes] = await Promise.all([
        axios.get(`${API_URL}/leave/student/stats`, { headers }),
        axios.get(`${API_URL}/leave/my-requests`, { headers }),
        axios.get(`${API_URL}/attendance/student/${user.id}`, { headers }).catch(() => ({ data: { data: { attendance: [], statistics: {} } } }))
      ]);

      setStats(statsRes.data.data);
      setLeaves(leavesRes.data.data);
      
      // Set attendance stats
      if (attendanceRes.data.data && attendanceRes.data.data.statistics) {
        setAttendanceStats({
          totalDays: attendanceRes.data.data.statistics.totalDays || 0,
          presentDays: attendanceRes.data.data.statistics.presentDays || 0,
          absentDays: attendanceRes.data.data.statistics.absentDays || 0,
          leaveDays: attendanceRes.data.data.statistics.leaveDays || 0,
          attendancePercentage: parseFloat(attendanceRes.data.data.statistics.attendancePercentage || 0)
        });
      }
    } catch (error) {
      toast.error('Failed to load data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      toast.error('End date cannot be before start date');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/leave/submit`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success('Leave request submitted successfully!');
      setShowForm(false);
      setFormData({ reason: '', startDate: '', endDate: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit leave request');
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    setUploadingPhoto(true);

    try {
      const formData = new FormData();
      formData.append('photo', file);

      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/auth/upload-photo`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setProfilePhoto(response.data.photoUrl);
      toast.success('Profile photo updated successfully!');
      
      // Reset file input
      e.target.value = '';
      
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700'
    };
    return `px-3 py-1 rounded-full text-sm font-medium ${styles[status]}`;
  };

  const getStatusIcon = (status) => {
    if (status === 'approved') return <CheckCircle className="w-5 h-5 text-green-500" />;
    if (status === 'rejected') return <XCircle className="w-5 h-5 text-red-500" />;
    return <Clock className="w-5 h-5 text-yellow-500" />;
  };

  // FEATURE 1: Leave Balance Tracker
  const getLeaveBalance = () => {
    const totalQuota = 30; // Total annual leave days
    const usedDays = leaves
      .filter(l => l.status === 'approved')
      .reduce((sum, l) => {
        const start = new Date(l.startDate);
        const end = new Date(l.endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        return sum + days;
      }, 0);
    const remaining = totalQuota - usedDays;
    const percentage = (usedDays / totalQuota) * 100;
    
    return { totalQuota, usedDays, remaining, percentage: Math.min(percentage, 100) };
  };

  // FEATURE 4: Quick Stats Calculations
  const getQuickStats = () => {
    const approvalRate = stats.total > 0 
      ? ((stats.approved / stats.total) * 100).toFixed(1) 
      : 0;
    
    const avgResponseTime = leaves
      .filter(l => l.status !== 'pending')
      .reduce((sum, l) => {
        const submitted = new Date(l.createdAt);
        const reviewed = new Date(l.updatedAt);
        const days = Math.ceil((reviewed - submitted) / (1000 * 60 * 60 * 24));
        return sum + days;
      }, 0) / (leaves.filter(l => l.status !== 'pending').length || 1);

    const thisMonth = leaves.filter(l => {
      const date = new Date(l.createdAt);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).length;

    return { approvalRate, avgResponseTime: avgResponseTime.toFixed(1), thisMonth };
  };

  // FEATURE 7: Leave Recommendations
  const getRecommendations = () => {
    const recommendations = [];
    
    // Check approval patterns
    const recentApproved = leaves.filter(l => l.status === 'approved').slice(0, 5);
    if (recentApproved.length > 0) {
      const avgDuration = recentApproved.reduce((sum, l) => {
        const days = Math.ceil((new Date(l.endDate) - new Date(l.startDate)) / (1000 * 60 * 60 * 24)) + 1;
        return sum + days;
      }, 0) / recentApproved.length;
      
      recommendations.push({
        icon: Lightbulb,
        text: `Optimal leave duration: ${Math.round(avgDuration)} days (based on your approval history)`,
        color: 'text-yellow-600'
      });
    }

    // Check balance
    const balance = getLeaveBalance();
    if (balance.remaining < 5) {
      recommendations.push({
        icon: Target,
        text: `Low leave balance: Only ${balance.remaining} days remaining`,
        color: 'text-red-600'
      });
    } else if (balance.remaining > 20) {
      recommendations.push({
        icon: CalendarDays,
        text: `Good balance: ${balance.remaining} days available for planning`,
        color: 'text-green-600'
      });
    }

    // Best time to apply
    const quickStats = getQuickStats();
    recommendations.push({
      icon: TrendingUp,
      text: `Average approval time: ${quickStats.avgResponseTime} days`,
      color: 'text-blue-600'
    });

    return recommendations;
  };

  // FEATURE 10: Performance Insights
  const getPerformanceInsights = () => {
    const quickStats = getQuickStats();
    const balance = getLeaveBalance();
    
    const attendanceScore = Math.max(0, 100 - (balance.usedDays * 2)); // Mock calculation
    const approvalScore = parseFloat(quickStats.approvalRate);
    const overallScore = ((attendanceScore + approvalScore) / 2).toFixed(1);

    return {
      attendanceScore: attendanceScore.toFixed(1),
      approvalScore,
      overallScore,
      rank: overallScore > 80 ? 'Excellent' : overallScore > 60 ? 'Good' : 'Average'
    };
  };

  // FEATURE 11: Quick Actions
  const quickApplyLeave = async (type) => {
    const today = new Date().toISOString().split('T')[0];
    let startDate = today;
    let endDate = today;
    let reason = '';

    switch(type) {
      case 'today':
        reason = 'Emergency leave for today';
        break;
      case 'halfday':
        reason = 'Half day leave';
        endDate = today;
        break;
      case 'emergency':
        reason = 'Emergency situation';
        break;
      default:
        break;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/leave/submit`, 
        { reason, startDate, endDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`${type} leave applied successfully!`);
      setShowQuickActions(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply leave');
    }
  };

  // Filter leaves based on search and filter
  const getFilteredLeaves = () => {
    return leaves.filter(leave => {
      const matchesSearch = leave.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           leave.student?.name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filterStatus === 'all' || leave.status === filterStatus;
      return matchesSearch && matchesFilter;
    });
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
              <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-blue-900' : 'bg-blue-100'}`}>
                <User className={`w-6 h-6 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
              </div>
              <div>
                <h1 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Student Portal</h1>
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

              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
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
                {showNotifications && (
                  <NotificationDropdown
                    notifications={notifications}
                    unreadCount={unreadCount}
                    onMarkAsRead={markAsRead}
                    onMarkAllAsRead={markAllAsRead}
                    onClearAll={clearNotifications}
                    onClose={() => setShowNotifications(false)}
                    isDarkMode={isDarkMode}
                    role="student"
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
          
          {/* Tab Navigation */}
          <div className="mb-6 border-b border-gray-200 overflow-x-auto">
            <div className="flex gap-4 min-w-max">
              <button
                onClick={() => setActiveTab('overview')}
                className={`pb-3 px-2 font-medium transition ${
                  activeTab === 'overview'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Home className="w-4 h-4 inline mr-2" />
                Overview
              </button>
              <button
                onClick={() => setActiveTab('calendar')}
                className={`pb-3 px-2 font-medium transition ${
                  activeTab === 'calendar'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <CalendarDays className="w-4 h-4 inline mr-2" />
                Calendar
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`pb-3 px-2 font-medium transition ${
                  activeTab === 'history'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <FileText className="w-4 h-4 inline mr-2" />
                History
              </button>
              <button
                onClick={() => setActiveTab('insights')}
                className={`pb-3 px-2 font-medium transition ${
                  activeTab === 'insights'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <TrendingUp className="w-4 h-4 inline mr-2" />
                Insights
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`pb-3 px-2 font-medium transition ${
                  activeTab === 'profile'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Settings className="w-4 h-4 inline mr-2" />
                Profile
              </button>
            </div>
          </div>

          {/* Quick Actions Floating Button */}
          <div className="fixed bottom-6 right-6 z-40">
            <button
              onClick={() => setShowQuickActions(!showQuickActions)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition transform hover:scale-110"
            >
              <Zap className="w-6 h-6" />
            </button>
            
            {/* Quick Actions Menu */}
            {showQuickActions && (
              <div className="absolute bottom-16 right-0 bg-white rounded-lg shadow-xl border border-gray-200 p-4 w-64">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  Quick Actions
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={() => quickApplyLeave('today')}
                    className="w-full text-left px-4 py-2 bg-blue-50 hover:bg-blue-100 rounded-lg transition text-sm"
                  >
                    📅 Apply for Today
                  </button>
                  <button
                    onClick={() => quickApplyLeave('halfday')}
                    className="w-full text-left px-4 py-2 bg-green-50 hover:bg-green-100 rounded-lg transition text-sm"
                  >
                    ⏰ Half Day Leave
                  </button>
                  <button
                    onClick={() => quickApplyLeave('emergency')}
                    className="w-full text-left px-4 py-2 bg-red-50 hover:bg-red-100 rounded-lg transition text-sm"
                  >
                    🚨 Emergency Leave
                  </button>
                  <button
                    onClick={() => { setShowForm(true); setShowQuickActions(false); }}
                    className="w-full text-left px-4 py-2 bg-purple-50 hover:bg-purple-100 rounded-lg transition text-sm"
                  >
                    ➕ Custom Leave
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              {/* Welcome Hero Section */}
              <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 p-8 text-white">
                <div className="absolute inset-0 bg-black opacity-10"></div>
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-10 rounded-full"></div>
                <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white opacity-10 rounded-full"></div>
                <div className="relative z-10">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                      <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                        Welcome back, {user?.name?.split(' ')[0]}! 👋
                      </h1>
                      <p className="text-indigo-100 text-lg">
                        Here's what's happening with your leave requests today.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowForm(true)}
                      className="mt-4 md:mt-0 flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 rounded-xl font-semibold hover:bg-indigo-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                    >
                      <Plus className="w-5 h-5" />
                      New Leave Request
                    </button>
                  </div>
                </div>
              </div>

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
              <p className="text-sm text-gray-500 mt-1">Total Requests</p>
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

          {/* Pending */}
          <div className="group relative bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-100 to-transparent rounded-bl-full opacity-60"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-200 group-hover:scale-110 transition-transform duration-300 animate-pulse">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">Waiting</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
              <p className="text-sm text-gray-500 mt-1">Pending</p>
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

        {/* FEATURE 1: Leave Balance Tracker - Enhanced */}
        <div className="relative bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 rounded-2xl shadow-xl p-6 mb-6 text-white overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Target className="w-6 h-6" />
                  Leave Balance
                </h3>
                <p className="text-blue-100 text-sm mt-1">Your annual leave quota</p>
              </div>
              <div className="hidden sm:block text-right">
                <p className="text-4xl font-bold">{getLeaveBalance().remaining}</p>
                <p className="text-blue-100 text-sm">Days Left</p>
              </div>
            </div>
          
          {(() => {
            const balance = getLeaveBalance();
            return (
              <>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-white bg-opacity-15 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-blue-100 text-xs uppercase tracking-wide">Total</p>
                    <p className="text-2xl font-bold mt-1">{balance.totalQuota}</p>
                  </div>
                  <div className="bg-white bg-opacity-15 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-blue-100 text-xs uppercase tracking-wide">Used</p>
                    <p className="text-2xl font-bold mt-1">{balance.usedDays}</p>
                  </div>
                  <div className="bg-white bg-opacity-15 rounded-xl p-4 backdrop-blur-sm sm:hidden">
                    <p className="text-blue-100 text-xs uppercase tracking-wide">Left</p>
                    <p className="text-2xl font-bold mt-1">{balance.remaining}</p>
                  </div>
                </div>
                
                {/* Progress Bar - Enhanced */}
                <div className="relative">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-blue-100">Usage Progress</span>
                    <span className="font-semibold">{balance.percentage.toFixed(1)}%</span>
                  </div>
                  <div className="bg-white bg-opacity-20 rounded-full h-4 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-white to-cyan-200 h-full transition-all duration-700 rounded-full shadow-inner"
                      style={{ width: `${balance.percentage}%` }}
                    ></div>
                  </div>
                </div>
              </>
            );
          })()}
          </div>
        </div>

        {/* ATTENDANCE TRACKING SECTION - Enhanced */}
        <div className="relative bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl shadow-xl p-6 mb-6 text-white overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30"></div>
          <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Activity className="w-6 h-6" />
                Attendance Tracker
              </h3>
              <p className="text-emerald-100 text-sm mt-1">Your campus attendance record</p>
            </div>
            <div className="hidden sm:block text-right">
              <p className="text-4xl font-bold">{attendanceStats.attendancePercentage.toFixed(0)}%</p>
              <p className="text-emerald-100 text-sm">Attendance</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white bg-opacity-15 rounded-xl p-4 backdrop-blur-sm">
              <p className="text-emerald-100 text-xs uppercase tracking-wide mb-1">Total Days</p>
              <p className="text-2xl font-bold">{attendanceStats.totalDays}</p>
            </div>
            <div className="bg-white bg-opacity-15 rounded-xl p-4 backdrop-blur-sm">
              <p className="text-emerald-100 text-xs uppercase tracking-wide mb-1">Present</p>
              <p className="text-2xl font-bold flex items-center gap-1">
                {attendanceStats.presentDays}
                <CheckCircle className="w-4 h-4" />
              </p>
            </div>
            <div className="bg-white bg-opacity-15 rounded-xl p-4 backdrop-blur-sm">
              <p className="text-emerald-100 text-xs uppercase tracking-wide mb-1">Absent</p>
              <p className="text-2xl font-bold flex items-center gap-1">
                {attendanceStats.absentDays}
                <XCircle className="w-4 h-4" />
              </p>
            </div>
            <div className="bg-white bg-opacity-15 rounded-xl p-4 backdrop-blur-sm">
              <p className="text-emerald-100 text-xs uppercase tracking-wide mb-1">On Leave</p>
              <p className="text-2xl font-bold flex items-center gap-1">
                {attendanceStats.leaveDays}
                <Calendar className="w-4 h-4" />
              </p>
            </div>
          </div>
          
          {/* Attendance Progress Bar */}
          <div className="relative">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Attendance Progress</span>
              <span className="text-lg font-bold sm:hidden">
                {attendanceStats.attendancePercentage.toFixed(1)}%
              </span>
            </div>
            <div className="bg-white bg-opacity-20 rounded-full h-4 overflow-hidden">
              <div 
                className={`h-full transition-all duration-700 rounded-full ${
                  attendanceStats.attendancePercentage >= 75 
                    ? 'bg-gradient-to-r from-white to-emerald-200' 
                    : attendanceStats.attendancePercentage >= 60 
                    ? 'bg-gradient-to-r from-yellow-300 to-yellow-400' 
                    : 'bg-gradient-to-r from-red-300 to-red-400'
                }`}
                style={{ width: `${attendanceStats.attendancePercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Attendance Status Message */}
          <div className="flex items-start gap-2 bg-white bg-opacity-15 rounded-xl p-4 mt-4 backdrop-blur-sm">
            {attendanceStats.attendancePercentage >= 75 ? (
              <>
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium">Excellent Attendance!</p>
                  <p className="text-xs text-emerald-100 mt-1">
                    You're maintaining great attendance. Keep it up!
                  </p>
                </div>
              </>
            ) : attendanceStats.attendancePercentage >= 60 ? (
              <>
                <Clock className="w-5 h-5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium">Warning: Low Attendance</p>
                  <p className="text-xs text-emerald-100 mt-1">
                    Your attendance is below 75%. Please improve to avoid issues.
                  </p>
                </div>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium">Critical: Very Low Attendance</p>
                  <p className="text-xs text-emerald-100 mt-1">
                    Your attendance is below 60%. Immediate action required!
                  </p>
                </div>
              </>
            )}
          </div>
          </div>
        </div>

        {/* PENDING TESTS / QUIZ SECTION */}
        <PendingTests darkMode={isDarkMode} />

        {/* FEATURE 7: Leave Recommendations - Enhanced */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Lightbulb className="w-5 h-5 text-yellow-600" />
            </div>
            Smart Recommendations
          </h3>
          <div className="space-y-3">
            {getRecommendations().map((rec, idx) => (
              <div key={idx} className="flex items-start gap-3 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-100 hover:shadow-md transition-shadow duration-300">
                <div className={`p-2 rounded-lg ${rec.color.includes('green') ? 'bg-green-100' : rec.color.includes('yellow') ? 'bg-yellow-100' : rec.color.includes('blue') ? 'bg-blue-100' : 'bg-gray-100'}`}>
                  <rec.icon className={`w-5 h-5 ${rec.color}`} />
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{rec.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FEATURE 4: Quick Stats Dashboard */}
        {(() => {
          const quickStats = getQuickStats();
          return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-600 text-sm">Approval Rate</p>
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-3xl font-bold text-green-600">{quickStats.approvalRate}%</p>
                <p className="text-xs text-gray-500 mt-1">Your success rate</p>
              </div>
              
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-600 text-sm">Avg Response Time</p>
                  <Clock className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-3xl font-bold text-blue-600">{quickStats.avgResponseTime}</p>
                <p className="text-xs text-gray-500 mt-1">Days to approval</p>
              </div>
              
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-600 text-sm">This Month</p>
                  <Calendar className="w-5 h-5 text-purple-500" />
                </div>
                <p className="text-3xl font-bold text-purple-600">{quickStats.thisMonth}</p>
                <p className="text-xs text-gray-500 mt-1">Requests submitted</p>
              </div>
            </div>
          );
        })()}

        {/* Apply Leave Button */}
        <div className="mb-4 sm:mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-blue-700 transition text-sm sm:text-base"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            {showForm ? 'Cancel' : 'Apply for Leave'}
          </button>
        </div>

        {/* Leave Application Form */}
        {showForm && (
          <div className={`rounded-lg shadow-lg p-4 sm:p-6 mb-6 sm:mb-8 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className={`text-lg sm:text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Apply for Leave</h2>
              <div className="flex gap-2">
                <QuickTemplatePicker
                  onSelectTemplate={(reason) => setFormData({ ...formData, reason })}
                  isDarkMode={isDarkMode}
                />
                <button
                  type="button"
                  onClick={() => setShowTemplatesModal(true)}
                  className={`px-3 py-1.5 text-sm rounded-lg transition ${
                    isDarkMode 
                      ? 'bg-purple-900/30 text-purple-400 hover:bg-purple-900/50' 
                      : 'bg-purple-100 text-purple-600 hover:bg-purple-200'
                  }`}
                >
                  All Templates
                </button>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              <div>
                <label className={`block text-xs sm:text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Reason for Leave
                </label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className={`w-full px-3 sm:px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  rows="3"
                  placeholder="Enter reason for leave... (or use a template)"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className={`block text-xs sm:text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className={`w-full px-3 sm:px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300'
                    }`}
                    required
                  />
                </div>

                <div>
                  <label className={`block text-xs sm:text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    End Date
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className={`w-full px-3 sm:px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300'
                    }`}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 sm:py-3 rounded-lg hover:bg-blue-700 transition font-medium text-sm sm:text-base"
              >
                Submit Leave Request
              </button>
            </form>
          </div>
        )}

        {/* Leave Requests Table/Cards */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">My Leave Requests</h2>
          </div>

          {leaves.length === 0 ? (
            <div className="p-6 sm:p-8 text-center text-gray-500">
              <FileText className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-gray-300" />
              <p className="text-sm sm:text-base">No leave requests yet. Click "Apply for Leave" to get started.</p>
            </div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="block md:hidden divide-y divide-gray-200">
                {leaves.map((leave) => (
                  <div key={leave._id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <div className="text-xs">
                          <p className="text-gray-900 font-medium">
                            {new Date(leave.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(leave.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </p>
                          <p className="text-gray-500">
                            {leave.numberOfDays} day(s)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(leave.status)}
                        <span className={`${getStatusBadge(leave.status)} text-xs px-2 py-0.5`}>
                          {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2">
                      <p className="text-sm text-gray-900 font-medium mb-1">Reason:</p>
                      <p className="text-sm text-gray-600 line-clamp-2">{leave.reason}</p>
                    </div>
                    {leave.teacherComment && (
                      <div className="mt-2 bg-gray-50 rounded p-2">
                        <p className="text-xs text-gray-700">
                          <strong>Teacher:</strong> {leave.teacherComment}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Dates
                      </th>
                      <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reason
                      </th>
                      <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Teacher Comment
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {leaves.map((leave) => (
                      <tr key={leave._id} className="hover:bg-gray-50">
                        <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <div className="text-sm">
                              <p className="text-gray-900">
                                {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                              </p>
                              <p className="text-gray-500 text-xs">
                                {leave.numberOfDays} day(s)
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 lg:px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {leave.reason}
                          </div>
                        </td>
                        <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(leave.status)}
                            <span className={getStatusBadge(leave.status)}>
                              {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 lg:px-6 py-4">
                          <div className="text-sm text-gray-600">
                            {leave.teacherComment || '-'}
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
            </>
          )}

          {/* CALENDAR TAB - FEATURE 3 */}
          {activeTab === 'calendar' && (
            <StudentCalendarView leaves={leaves} />
          )}

          {/* HISTORY TAB - FEATURE 5 */}
          {activeTab === 'history' && (
            <div className={`rounded-xl shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Leave History</h2>
                
                {/* Export Buttons */}
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      exportToPDF(filteredLeaves.length > 0 ? filteredLeaves : leaves, 'My Leave History', user?.name);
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
                      exportToExcel(filteredLeaves.length > 0 ? filteredLeaves : leaves, 'My Leave History');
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
              
              {/* Advanced Search and Filter */}
              <AdvancedFilters
                data={leaves}
                onFilteredDataChange={setFilteredLeaves}
                searchFields={['reason', 'status']}
                isDarkMode={isDarkMode}
                showDateFilter={true}
                showStatusFilter={true}
              />
              
              {/* Filtered Leave List */}
              <div className="space-y-3 mt-6">
                {(filteredLeaves.length > 0 ? filteredLeaves : leaves).map(leave => (
                  <div key={leave._id} className={`border rounded-lg p-4 hover:shadow-md transition ${
                    isDarkMode ? 'border-gray-700 hover:bg-gray-700/50' : 'border-gray-200 hover:bg-gray-50'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Calendar className={`w-5 h-5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                          <div>
                            <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{leave.reason}</p>
                            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                              {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()} ({leave.numberOfDays} days)
                            </p>
                          </div>
                        </div>
                        {leave.teacherComment && (
                          <div className="mt-2 pl-8">
                            <p className={`text-sm italic ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>"{leave.teacherComment}"</p>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={getStatusBadge(leave.status)}>
                          {leave.status}
                        </span>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                          {new Date(leave.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                
                {leaves.length === 0 && (
                  <div className="text-center py-12">
                    <FileText className={`w-16 h-16 mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`} />
                    <p className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>No leave requests found</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* INSIGHTS TAB - FEATURE 10 */}
          {activeTab === 'insights' && (
            <div className="space-y-6">
              <h2 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Performance Insights</h2>
              
              {(() => {
                const insights = getPerformanceInsights();
                const balance = getLeaveBalance();
                
                return (
                  <>
                    {/* Overall Score */}
                    <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-purple-100 text-sm">Overall Performance</p>
                          <p className="text-4xl font-bold mt-2">{insights.overallScore}</p>
                          <p className="text-purple-100 mt-1">{insights.rank} Performance</p>
                        </div>
                        <Award className="w-20 h-20 opacity-50" />
                      </div>
                    </div>
                    
                    {/* Charts Row */}
                    <div className="grid lg:grid-cols-2 gap-6">
                      <StatusPieChart data={stats} isDarkMode={isDarkMode} />
                      <WeeklyActivityChart leaves={leaves} isDarkMode={isDarkMode} />
                    </div>

                    <MonthlyTrendChart leaves={leaves} isDarkMode={isDarkMode} />
                    
                    {/* Performance Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className={`rounded-xl shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Attendance Score</h3>
                          <Activity className="w-5 h-5 text-green-500" />
                        </div>
                        <div className="relative pt-1">
                          <div className="flex mb-2 items-center justify-between">
                            <div>
                              <span className="text-3xl font-bold text-green-500">{insights.attendanceScore}</span>
                            </div>
                          </div>
                          <div className={`rounded-full h-3 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                            <div 
                              className="bg-green-500 h-3 rounded-full transition-all"
                              style={{ width: `${insights.attendanceScore}%` }}
                            ></div>
                          </div>
                        </div>
                        <p className={`text-sm mt-3 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Based on leave utilization</p>
                      </div>
                      
                      <div className={`rounded-xl shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Approval Rate</h3>
                          <CheckCircle className="w-5 h-5 text-blue-500" />
                        </div>
                        <div className="relative pt-1">
                          <div className="flex mb-2 items-center justify-between">
                            <div>
                              <span className="text-3xl font-bold text-blue-500">{insights.approvalScore}%</span>
                            </div>
                          </div>
                          <div className={`rounded-full h-3 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                            <div 
                              className="bg-blue-500 h-3 rounded-full transition-all"
                              style={{ width: `${insights.approvalScore}%` }}
                            ></div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 mt-3">Requests approved vs total</p>
                      </div>
                    </div>
                    
                    {/* Stats Comparison */}
                    <div className={`rounded-xl shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                      <h3 className={`font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Your Statistics</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className={`text-center p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                          <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{stats.total}</p>
                          <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Requests</p>
                        </div>
                        <div className={`text-center p-4 rounded-lg ${isDarkMode ? 'bg-green-900/50' : 'bg-green-50'}`}>
                          <p className={`text-2xl font-bold ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>{stats.approved}</p>
                          <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Approved</p>
                        </div>
                        <div className={`text-center p-4 rounded-lg ${isDarkMode ? 'bg-yellow-900/50' : 'bg-yellow-50'}`}>
                          <p className={`text-2xl font-bold ${isDarkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>{stats.pending}</p>
                          <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Pending</p>
                        </div>
                        <div className={`text-center p-4 rounded-lg ${isDarkMode ? 'bg-blue-900/50' : 'bg-blue-50'}`}>
                          <p className={`text-2xl font-bold ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>{balance.remaining}</p>
                          <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Days Left</p>
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* PROFILE TAB - FEATURE 6 */}
          {activeTab === 'profile' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Profile Management</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Card */}
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="text-center">
                    <div className="relative inline-block">
                      <div className="w-24 h-24 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto overflow-hidden">
                        {user?.profilePicture || profilePhoto ? (
                          <img 
                            src={
                              // Check if it's a Google profile picture (starts with http)
                              (user?.profilePicture?.startsWith('http') || profilePhoto?.startsWith('http'))
                                ? (profilePhoto || user?.profilePicture)
                                : `http://localhost:5000${profilePhoto || user?.profilePicture}`
                            } 
                            alt="Profile" 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          user?.name?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <input
                        type="file"
                        id="photo-upload"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                        disabled={uploadingPhoto}
                      />
                      <label
                        htmlFor="photo-upload"
                        className={`absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition ${
                          uploadingPhoto ? 'cursor-not-allowed opacity-75' : 'cursor-pointer hover:bg-gray-50'
                        }`}
                        title="Upload custom photo"
                      >
                        {uploadingPhoto ? (
                          <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Camera className="w-4 h-4 text-gray-600" />
                        )}
                      </label>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      {user?.googleId ? 'Google photo shown • Click camera to change' : 'Click camera to upload photo'}
                    </p>
                    <h3 className="font-bold text-gray-900 text-xl mt-2">{user?.name}</h3>
                    <p className="text-gray-500 text-sm">{user?.email}</p>
                    <div className="mt-4 inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium">
                      <User className="w-3 h-3 mr-1" />
                      Student
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Member Since</span>
                        <span className="font-medium text-gray-900">
                          {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Role</span>
                        <span className="font-medium text-gray-900">Student</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Edit Profile Form */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Edit className="w-5 h-5 text-blue-600" />
                      Personal Information
                    </h3>
                    <form className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Full Name
                          </label>
                          <input
                            type="text"
                            defaultValue={user?.name}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email
                          </label>
                          <input
                            type="email"
                            defaultValue={user?.email}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                      >
                        Save Changes
                      </button>
                    </form>
                  </div>
                  
                  {/* Change Password */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Lock className="w-5 h-5 text-red-600" />
                      Change Password
                    </h3>
                    <form className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Current Password
                        </label>
                        <input
                          type="password"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter current password"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          New Password
                        </label>
                        <input
                          type="password"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter new password"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Confirm new password"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full md:w-auto px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                      >
                        Update Password
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        isOpen={showShortcutsModal}
        onClose={() => setShowShortcutsModal(false)}
        isDarkMode={isDarkMode}
        role="student"
      />

      {/* Leave Templates Modal */}
      <LeaveTemplatesModal
        isOpen={showTemplatesModal}
        onClose={() => setShowTemplatesModal(false)}
        onSelectTemplate={(reason) => setFormData({ ...formData, reason })}
        isDarkMode={isDarkMode}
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
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDarkMode={isDarkMode}
        onNewLeave={() => setShowForm(true)}
        role="student"
      />
      
      {/* Add padding at bottom for mobile nav */}
      <div className="h-16 md:hidden" />
    </div>
  );
};

export default StudentDashboard;
