import React from 'react';
import { motion } from 'framer-motion';
import { Settings, Percent, Trophy, Clock, Shield, Brain, CalendarDays, Save } from 'lucide-react';

const SystemSettings = () => {
  const settings = [
    { icon: Percent, title: 'Minimum Attendance', value: '75%', desc: 'Required attendance percentage', color: 'text-blue-600', bg: 'bg-blue-100' },
    { icon: Trophy, title: 'MCQ Passing Score', value: '60%', desc: 'Minimum score to pass MCQ tests', color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { icon: Trophy, title: 'Coding Passing Score', value: '50%', desc: 'Minimum score for coding tests', color: 'text-purple-600', bg: 'bg-purple-100' },
    { icon: Shield, title: 'Auto-Approval Threshold', value: '85%', desc: 'Score for automatic approval', color: 'text-amber-600', bg: 'bg-amber-100' },
    { icon: CalendarDays, title: 'Max Leave Days', value: '7 days', desc: 'Maximum days per request', color: 'text-red-600', bg: 'bg-red-100' },
    { icon: Clock, title: 'Tab Switch Limit', value: '3', desc: 'Anti-cheat tab switch limit', color: 'text-indigo-600', bg: 'bg-indigo-100' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Hero Header */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 p-6 md:p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-5 rounded-full"></div>
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white opacity-5 rounded-full"></div>
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl">
                  <Settings className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold">System Settings</h1>
                  <p className="text-slate-300">Configure application parameters</p>
                </div>
              </div>
              <button className="flex items-center gap-2 px-5 py-3 bg-emerald-500 text-white rounded-xl font-semibold hover:bg-emerald-600 transition-all duration-300 shadow-lg">
                <Save className="w-5 h-5" />
                Save Changes
              </button>
            </div>
          </div>
        </div>

        {/* Settings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
          {settings.map((setting, index) => (
            <motion.div
              key={setting.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              whileHover={{ scale: 1.02, y: -3 }}
              className="group relative bg-white p-5 rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-gray-100 to-transparent rounded-bl-full opacity-60"></div>
              <div className="relative">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2.5 ${setting.bg} rounded-xl shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                    <setting.icon className={`w-5 h-5 ${setting.color}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{setting.title}</h3>
                    <p className="text-xs text-gray-500">{setting.desc}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-gray-900">{setting.value}</span>
                  <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">Edit</button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* AI Configuration */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 rounded-2xl p-6 border border-indigo-100 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 bg-indigo-100 rounded-xl">
              <Brain className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">AI Model Configuration</h2>
              <p className="text-sm text-gray-500">Configure AI-powered test generation</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500 mb-1">Model Provider</p>
              <p className="font-semibold text-gray-900">Google Gemini</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500 mb-1">Question Quality</p>
              <p className="font-semibold text-gray-900">High</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500 mb-1">Generation Speed</p>
              <p className="font-semibold text-gray-900">Balanced</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default SystemSettings;
