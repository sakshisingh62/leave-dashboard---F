import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Code2, Clock, Shield, Save, BarChart3, Play, CheckCircle, AlertTriangle } from 'lucide-react';

const TakeTest = () => {
  const features = [
    { icon: BookOpen, title: 'MCQ Questions', desc: 'Multiple choice questions with built-in timer', color: 'text-blue-600', bg: 'bg-blue-100' },
    { icon: Code2, title: 'Code Editor', desc: 'Full-featured code editor for coding problems', color: 'text-purple-600', bg: 'bg-purple-100' },
    { icon: Shield, title: 'Proctoring', desc: 'Tab switching and copy-paste detection', color: 'text-red-600', bg: 'bg-red-100' },
    { icon: Save, title: 'Auto-Save', desc: 'Your progress is saved automatically', color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { icon: BarChart3, title: 'Progress Indicator', desc: 'Track your progress through the test', color: 'text-amber-600', bg: 'bg-amber-100' },
    { icon: Clock, title: 'Time Management', desc: 'Clear timer and time warnings', color: 'text-indigo-600', bg: 'bg-indigo-100' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        {/* Hero Header */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6 md:p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-10 rounded-full"></div>
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white opacity-10 rounded-full"></div>
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold">Take Test</h1>
                  <p className="text-purple-100">Complete your assessment to approve leave request</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Warning Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 mb-6 shadow-lg"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-100 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-amber-800 mb-1">Before You Begin</h3>
              <p className="text-sm text-amber-700">
                Make sure you have a stable internet connection. The test cannot be paused once started. 
                Tab switching will be monitored and excessive switching may result in test termination.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Test Info Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-5 rounded-2xl shadow-lg border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BookOpen className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-sm text-gray-500">Questions</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">15</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-white p-5 rounded-2xl shadow-lg border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-sm text-gray-500">Duration</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">30 min</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-5 rounded-2xl shadow-lg border border-gray-100 col-span-2 md:col-span-1"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              </div>
              <span className="text-sm text-gray-500">Passing Score</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">60%</p>
          </motion.div>
        </div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8 mb-6"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-6">Test Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="flex items-start gap-3 p-4 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all duration-300"
              >
                <div className={`p-2.5 ${feature.bg} rounded-xl`}>
                  <feature.icon className={`w-5 h-5 ${feature.color}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">{feature.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Start Test Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-center"
        >
          <button className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-200 hover:shadow-2xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 hover:-translate-y-1">
            <Play className="w-6 h-6" />
            Start Test Now
          </button>
          <p className="text-sm text-gray-500 mt-3">By starting, you agree to the test proctoring terms</p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default TakeTest;
