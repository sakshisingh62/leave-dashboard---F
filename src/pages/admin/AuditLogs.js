import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Clock, User, Shield, Search, Filter, Download, CheckCircle, XCircle, LogIn, Settings } from 'lucide-react';

const AuditLogs = () => {
  const recentLogs = [
    { action: 'Leave Approved', user: 'Dr. Smith', time: '2 minutes ago', type: 'success', icon: CheckCircle },
    { action: 'User Login', user: 'John Doe', time: '5 minutes ago', type: 'info', icon: LogIn },
    { action: 'Leave Rejected', user: 'Prof. Wilson', time: '12 minutes ago', type: 'error', icon: XCircle },
    { action: 'Settings Updated', user: 'Admin', time: '1 hour ago', type: 'warning', icon: Settings },
  ];

  const features = [
    { icon: Clock, title: 'Timestamps', desc: 'Precise timing for all actions', color: 'text-blue-600', bg: 'bg-blue-100' },
    { icon: User, title: 'User Actions', desc: 'Track all user activities', color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { icon: Shield, title: 'Security Events', desc: 'Monitor security violations', color: 'text-red-600', bg: 'bg-red-100' },
    { icon: Download, title: 'Export Logs', desc: 'Export for compliance', color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Hero Header */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-rose-600 via-red-600 to-orange-600 p-6 md:p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-10 rounded-full"></div>
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white opacity-10 rounded-full"></div>
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                  <FileText className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold">Audit Logs</h1>
                  <p className="text-rose-100">Monitor system activities and security events</p>
                </div>
              </div>
              <button className="flex items-center gap-2 px-5 py-3 bg-white text-rose-600 rounded-xl font-semibold hover:bg-rose-50 transition-all duration-300 shadow-lg">
                <Download className="w-5 h-5" />
                Export Logs
              </button>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-5 mb-6"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search logs by action, user, or date..."
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
              />
            </div>
            <button className="flex items-center gap-2 px-5 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors">
              <Filter className="w-5 h-5" />
              Filters
            </button>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8 mb-6"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {recentLogs.map((log, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-300 hover:shadow-md ${
                  log.type === 'success' ? 'border-emerald-100 bg-emerald-50/50' :
                  log.type === 'error' ? 'border-red-100 bg-red-50/50' :
                  log.type === 'warning' ? 'border-amber-100 bg-amber-50/50' :
                  'border-blue-100 bg-blue-50/50'
                }`}
              >
                <div className={`p-2.5 rounded-xl ${
                  log.type === 'success' ? 'bg-emerald-100' :
                  log.type === 'error' ? 'bg-red-100' :
                  log.type === 'warning' ? 'bg-amber-100' :
                  'bg-blue-100'
                }`}>
                  <log.icon className={`w-5 h-5 ${
                    log.type === 'success' ? 'text-emerald-600' :
                    log.type === 'error' ? 'text-red-600' :
                    log.type === 'warning' ? 'text-amber-600' :
                    'text-blue-600'
                  }`} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{log.action}</p>
                  <p className="text-sm text-gray-500">by {log.user}</p>
                </div>
                <span className="text-sm text-gray-400">{log.time}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="bg-white p-5 rounded-2xl shadow-lg border border-gray-100 text-center"
            >
              <div className={`p-3 ${feature.bg} rounded-xl w-fit mx-auto mb-3`}>
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="font-semibold text-gray-900 text-sm">{feature.title}</h3>
              <p className="text-xs text-gray-500 mt-1">{feature.desc}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AuditLogs;
