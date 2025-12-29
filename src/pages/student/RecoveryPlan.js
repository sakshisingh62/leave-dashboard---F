import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Target, Lightbulb, TrendingUp, Calendar, CheckCircle, Play, Clock, Sparkles } from 'lucide-react';

const RecoveryPlan = () => {
  const planItems = [
    { icon: Target, title: 'Weak Topics Identified', desc: 'AI analyzes your test performance to find areas needing improvement', color: 'text-red-600', bg: 'bg-red-100', status: 'completed' },
    { icon: Lightbulb, title: 'Personalized Revision Tasks', desc: 'Custom study tasks based on your learning gaps', color: 'text-amber-600', bg: 'bg-amber-100', status: 'in-progress' },
    { icon: BookOpen, title: 'Practice Problems', desc: 'Curated practice problems and learning resources', color: 'text-blue-600', bg: 'bg-blue-100', status: 'pending' },
    { icon: TrendingUp, title: 'Progress Tracking', desc: 'Track your improvement over time', color: 'text-emerald-600', bg: 'bg-emerald-100', status: 'pending' },
    { icon: Calendar, title: 'Study Schedule', desc: 'AI-recommended study schedule for efficient learning', color: 'text-purple-600', bg: 'bg-purple-100', status: 'pending' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        {/* Hero Header */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 p-6 md:p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-10 rounded-full"></div>
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white opacity-10 rounded-full"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">Recovery Plan</h1>
                <p className="text-purple-100">AI-powered personalized learning recovery</p>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-6">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl">
                <Clock className="w-5 h-5 text-purple-200" />
                <span className="text-sm">Est. 3 days to complete</span>
              </div>
              <div className="flex items-center gap-2 bg-emerald-500/20 backdrop-blur-sm px-4 py-2 rounded-xl">
                <TrendingUp className="w-5 h-5 text-emerald-300" />
                <span className="text-sm text-emerald-200">20% completed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-6"
        >
          <h2 className="text-lg font-bold text-gray-900 mb-4">Your Progress</h2>
          <div className="relative">
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '20%' }}
                transition={{ duration: 1, delay: 0.5 }}
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
              />
            </div>
            <div className="flex justify-between mt-2 text-sm text-gray-500">
              <span>1 of 5 tasks completed</span>
              <span>20%</span>
            </div>
          </div>
        </motion.div>

        {/* Plan Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recovery Tasks</h2>
          <div className="space-y-4">
            {planItems.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className={`flex items-start gap-4 p-5 rounded-xl border transition-all duration-300 hover:shadow-md ${
                  item.status === 'completed' ? 'border-emerald-200 bg-emerald-50/50' :
                  item.status === 'in-progress' ? 'border-amber-200 bg-amber-50/50' :
                  'border-gray-100 bg-gray-50/50'
                }`}
              >
                <div className={`p-3 ${item.bg} rounded-xl shadow-sm`}>
                  <item.icon className={`w-6 h-6 ${item.color}`} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{item.title}</h3>
                    {item.status === 'completed' && (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">Completed</span>
                    )}
                    {item.status === 'in-progress' && (
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">In Progress</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">{item.desc}</p>
                </div>
                <button className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  item.status === 'completed' 
                    ? 'bg-emerald-100 text-emerald-700' 
                    : item.status === 'in-progress'
                    ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}>
                  {item.status === 'completed' ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Done
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      {item.status === 'in-progress' ? 'Continue' : 'Start'}
                    </>
                  )}
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default RecoveryPlan;
