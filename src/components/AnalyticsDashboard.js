import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { TrendingUp, TrendingDown, Users, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';

const COLORS = {
  approved: '#22c55e',
  rejected: '#ef4444', 
  pending: '#f59e0b',
  primary: '#3b82f6',
  secondary: '#8b5cf6',
  tertiary: '#06b6d4'
};

// Status Distribution Pie Chart
export const StatusPieChart = ({ data, isDarkMode }) => {
  const chartData = [
    { name: 'Approved', value: data.approved || 0, color: COLORS.approved },
    { name: 'Rejected', value: data.rejected || 0, color: COLORS.rejected },
    { name: 'Pending', value: data.pending || 0, color: COLORS.pending }
  ].filter(d => d.value > 0);

  return (
    <div className={`p-6 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
      <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        Leave Status Distribution
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: isDarkMode ? '#1f2937' : '#fff',
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// Monthly Trend Chart
export const MonthlyTrendChart = ({ leaves, isDarkMode }) => {
  const monthlyData = React.useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    const data = months.map((month, index) => {
      const monthLeaves = leaves.filter(leave => {
        const date = new Date(leave.createdAt || leave.startDate);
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
    
    return data;
  }, [leaves]);

  return (
    <div className={`p-6 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
      <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        Monthly Leave Trends
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={monthlyData}>
          <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
          <XAxis 
            dataKey="month" 
            stroke={isDarkMode ? '#9ca3af' : '#6b7280'}
            tick={{ fill: isDarkMode ? '#9ca3af' : '#6b7280' }}
          />
          <YAxis 
            stroke={isDarkMode ? '#9ca3af' : '#6b7280'}
            tick={{ fill: isDarkMode ? '#9ca3af' : '#6b7280' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: isDarkMode ? '#1f2937' : '#fff',
              border: 'none',
              borderRadius: '8px',
              color: isDarkMode ? '#fff' : '#111'
            }}
          />
          <Legend />
          <Area type="monotone" dataKey="approved" stackId="1" stroke={COLORS.approved} fill={COLORS.approved} fillOpacity={0.6} />
          <Area type="monotone" dataKey="rejected" stackId="1" stroke={COLORS.rejected} fill={COLORS.rejected} fillOpacity={0.6} />
          <Area type="monotone" dataKey="pending" stackId="1" stroke={COLORS.pending} fill={COLORS.pending} fillOpacity={0.6} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// Weekly Activity Bar Chart
export const WeeklyActivityChart = ({ leaves, isDarkMode }) => {
  const weeklyData = React.useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    return days.map((day, index) => ({
      day,
      requests: leaves.filter(l => new Date(l.createdAt || l.startDate).getDay() === index).length
    }));
  }, [leaves]);

  return (
    <div className={`p-6 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
      <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        Requests by Day of Week
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={weeklyData}>
          <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
          <XAxis 
            dataKey="day" 
            stroke={isDarkMode ? '#9ca3af' : '#6b7280'}
            tick={{ fill: isDarkMode ? '#9ca3af' : '#6b7280' }}
          />
          <YAxis 
            stroke={isDarkMode ? '#9ca3af' : '#6b7280'}
            tick={{ fill: isDarkMode ? '#9ca3af' : '#6b7280' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: isDarkMode ? '#1f2937' : '#fff',
              border: 'none',
              borderRadius: '8px',
              color: isDarkMode ? '#fff' : '#111'
            }}
          />
          <Bar dataKey="requests" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Duration Analysis Chart
export const DurationChart = ({ leaves, isDarkMode }) => {
  const durationData = React.useMemo(() => {
    const ranges = [
      { label: '1 Day', min: 1, max: 1 },
      { label: '2-3 Days', min: 2, max: 3 },
      { label: '4-7 Days', min: 4, max: 7 },
      { label: '1-2 Weeks', min: 8, max: 14 },
      { label: '2+ Weeks', min: 15, max: Infinity }
    ];

    return ranges.map(range => ({
      range: range.label,
      count: leaves.filter(l => {
        const days = l.numberOfDays || Math.ceil(
          (new Date(l.endDate) - new Date(l.startDate)) / (1000 * 60 * 60 * 24)
        ) + 1;
        return days >= range.min && days <= range.max;
      }).length
    }));
  }, [leaves]);

  return (
    <div className={`p-6 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
      <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        Leave Duration Distribution
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={durationData} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
          <XAxis 
            type="number"
            stroke={isDarkMode ? '#9ca3af' : '#6b7280'}
            tick={{ fill: isDarkMode ? '#9ca3af' : '#6b7280' }}
          />
          <YAxis 
            type="category"
            dataKey="range"
            stroke={isDarkMode ? '#9ca3af' : '#6b7280'}
            tick={{ fill: isDarkMode ? '#9ca3af' : '#6b7280' }}
            width={80}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: isDarkMode ? '#1f2937' : '#fff',
              border: 'none',
              borderRadius: '8px',
              color: isDarkMode ? '#fff' : '#111'
            }}
          />
          <Bar dataKey="count" fill={COLORS.secondary} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Stats Cards
export const StatsCards = ({ stats, previousStats, isDarkMode }) => {
  const calculateChange = (current, previous) => {
    if (!previous || previous === 0) return null;
    return ((current - previous) / previous * 100).toFixed(1);
  };

  const cards = [
    {
      title: 'Total Requests',
      value: stats.total,
      icon: Calendar,
      color: 'blue',
      change: calculateChange(stats.total, previousStats?.total)
    },
    {
      title: 'Approved',
      value: stats.approved,
      icon: CheckCircle,
      color: 'green',
      change: calculateChange(stats.approved, previousStats?.approved)
    },
    {
      title: 'Rejected',
      value: stats.rejected,
      icon: XCircle,
      color: 'red',
      change: calculateChange(stats.rejected, previousStats?.rejected)
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'yellow',
      change: calculateChange(stats.pending, previousStats?.pending)
    }
  ];

  const colorClasses = {
    blue: isDarkMode ? 'bg-blue-900/50 text-blue-400' : 'bg-blue-50 text-blue-600',
    green: isDarkMode ? 'bg-green-900/50 text-green-400' : 'bg-green-50 text-green-600',
    red: isDarkMode ? 'bg-red-900/50 text-red-400' : 'bg-red-50 text-red-600',
    yellow: isDarkMode ? 'bg-yellow-900/50 text-yellow-400' : 'bg-yellow-50 text-yellow-600'
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <div 
          key={index}
          className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg transition-transform hover:scale-105`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className={`p-2 rounded-lg ${colorClasses[card.color]}`}>
              <card.icon className="w-5 h-5" />
            </div>
            {card.change !== null && (
              <div className={`flex items-center gap-1 text-xs ${
                parseFloat(card.change) >= 0 ? 'text-green-500' : 'text-red-500'
              }`}>
                {parseFloat(card.change) >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {Math.abs(card.change)}%
              </div>
            )}
          </div>
          <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {card.value}
          </p>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {card.title}
          </p>
        </div>
      ))}
    </div>
  );
};

// Full Analytics Dashboard
const AnalyticsDashboard = ({ stats, leaves, isDarkMode }) => {
  return (
    <div className="space-y-6">
      <StatsCards stats={stats} isDarkMode={isDarkMode} />
      
      <div className="grid lg:grid-cols-2 gap-6">
        <StatusPieChart data={stats} isDarkMode={isDarkMode} />
        <WeeklyActivityChart leaves={leaves} isDarkMode={isDarkMode} />
      </div>
      
      <MonthlyTrendChart leaves={leaves} isDarkMode={isDarkMode} />
      
      <div className="grid lg:grid-cols-2 gap-6">
        <DurationChart leaves={leaves} isDarkMode={isDarkMode} />
        
        {/* Quick Stats */}
        <div className={`p-6 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
          <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Quick Insights
          </h3>
          <div className="space-y-4">
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-between">
                <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Approval Rate</span>
                <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {stats.total > 0 ? ((stats.approved / stats.total) * 100).toFixed(1) : 0}%
                </span>
              </div>
              <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 rounded-full transition-all duration-500"
                  style={{ width: `${stats.total > 0 ? (stats.approved / stats.total) * 100 : 0}%` }}
                />
              </div>
            </div>
            
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-between">
                <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Avg Days per Leave</span>
                <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {leaves.length > 0 
                    ? (leaves.reduce((acc, l) => acc + (l.numberOfDays || 1), 0) / leaves.length).toFixed(1)
                    : 0
                  } days
                </span>
              </div>
            </div>
            
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-between">
                <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Total Days Taken</span>
                <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {leaves.filter(l => l.status === 'approved').reduce((acc, l) => acc + (l.numberOfDays || 1), 0)} days
                </span>
              </div>
            </div>

            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-between">
                <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Response Rate</span>
                <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {stats.total > 0 
                    ? (((stats.approved + stats.rejected) / stats.total) * 100).toFixed(1) 
                    : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
