import React from 'react';
import { motion } from 'framer-motion';
import { Users, GraduationCap, BookUser, Clock, Shield, Settings, FileText, Activity, TrendingUp, BarChart3 } from 'lucide-react';

const AdminDashboard = () => {
  const stats = [
    { label: 'Total Users', value: '1,234', icon: Users, color: 'from-blue-500 to-blue-600', shadowColor: 'shadow-blue-200', bgColor: 'from-blue-100' },
    { label: 'Students', value: '1,050', icon: GraduationCap, color: 'from-indigo-500 to-indigo-600', shadowColor: 'shadow-indigo-200', bgColor: 'from-indigo-100' },
    { label: 'Faculty', value: '180', icon: BookUser, color: 'from-emerald-500 to-emerald-600', shadowColor: 'shadow-emerald-200', bgColor: 'from-emerald-100' },
    { label: 'Active Leaves', value: '45', icon: Clock, color: 'from-amber-500 to-amber-600', shadowColor: 'shadow-amber-200', bgColor: 'from-amber-100' },
  ];

  const features = [
    { icon: Users, title: 'User Management', desc: 'Create, update, and manage user accounts', color: 'text-blue-600', bg: 'bg-blue-100' },
    { icon: FileText, title: 'Subject Management', desc: 'Manage subjects and lecture content', color: 'text-purple-600', bg: 'bg-purple-100' },
    { icon: Settings, title: 'System Settings', desc: 'Configure application settings', color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { icon: Shield, title: 'Audit & Security', desc: 'Monitor logs and security events', color: 'text-red-600', bg: 'bg-red-100' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Hero Header */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 p-6 md:p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-5 rounded-full"></div>
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white opacity-5 rounded-full"></div>
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold">Admin Dashboard</h1>
                    <p className="text-slate-300">System administration and management</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-emerald-500/20 backdrop-blur-sm px-4 py-2 rounded-xl">
                  <Activity className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm font-medium text-emerald-300">System Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.03, y: -5 }}
              className="group relative bg-white p-5 md:p-6 rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${stat.bgColor} to-transparent rounded-bl-full opacity-60`}></div>
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 bg-gradient-to-br ${stat.color} rounded-xl shadow-lg ${stat.shadowColor} group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Quick Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 rounded-2xl p-6 mb-8 border border-indigo-100 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <BarChart3 className="w-6 h-6 text-indigo-600" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Quick Statistics</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-medium text-emerald-600">+12%</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">98%</p>
              <p className="text-xs text-gray-500">System Uptime</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-medium text-emerald-600">+8%</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">156</p>
              <p className="text-xs text-gray-500">Leaves Today</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-medium text-emerald-600">+5%</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">89%</p>
              <p className="text-xs text-gray-500">Approval Rate</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-medium text-amber-600">avg</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">2.4h</p>
              <p className="text-xs text-gray-500">Response Time</p>
            </div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-6">System Administration Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                whileHover={{ scale: 1.02, x: 5 }}
                className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all duration-300 cursor-pointer"
              >
                <div className={`p-3 ${feature.bg} rounded-xl`}>
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
