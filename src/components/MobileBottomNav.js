import React from 'react';
import { Home, Calendar, Clock, User, Plus, TrendingUp, FileText, Bell } from 'lucide-react';

const MobileBottomNav = ({ 
  activeTab, 
  setActiveTab, 
  isDarkMode, 
  onNewLeave,
  pendingCount = 0,
  role = 'student' 
}) => {
  const studentTabs = [
    { id: 'overview', icon: Home, label: 'Home' },
    { id: 'calendar', icon: Calendar, label: 'Calendar' },
    { id: 'new', icon: Plus, label: 'New', isAction: true },
    { id: 'history', icon: Clock, label: 'History' },
    { id: 'profile', icon: User, label: 'Profile' }
  ];

  const teacherTabs = [
    { id: 'overview', icon: Home, label: 'Home' },
    { id: 'pending', icon: FileText, label: 'Pending', badge: pendingCount },
    { id: 'calendar', icon: Calendar, label: 'Calendar' },
    { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
    { id: 'audit', icon: Clock, label: 'History' }
  ];

  const tabs = role === 'teacher' ? teacherTabs : studentTabs;

  return (
    <nav className={`md:hidden fixed bottom-0 left-0 right-0 z-50 border-t safe-area-inset-bottom ${
      isDarkMode 
        ? 'bg-gray-900 border-gray-700' 
        : 'bg-white border-gray-200'
    }`}>
      <div className="flex justify-around items-center h-16 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          if (tab.isAction) {
            return (
              <button
                key={tab.id}
                onClick={onNewLeave}
                className="relative -top-4 flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg transform hover:scale-105 transition-transform"
              >
                <Icon className="w-6 h-6" />
              </button>
            );
          }
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                isActive
                  ? isDarkMode ? 'text-blue-400' : 'text-blue-600'
                  : isDarkMode ? 'text-gray-500' : 'text-gray-400'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
                {tab.badge > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-1 font-medium ${isActive ? 'font-semibold' : ''}`}>
                {tab.label}
              </span>
              {isActive && (
                <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 rounded-b-full ${
                  isDarkMode ? 'bg-blue-400' : 'bg-blue-600'
                }`} />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

// Simple floating action button for quick actions
export const FloatingActionButton = ({ onClick, isDarkMode }) => (
  <button
    onClick={onClick}
    className="md:hidden fixed bottom-20 right-4 z-40 w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform animate-float"
  >
    <Plus className="w-6 h-6" />
  </button>
);

export default MobileBottomNav;
