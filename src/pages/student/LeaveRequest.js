import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { leaveAPI, testAPI } from '../../api';
import { Calendar, FileText, Send, Clock, CheckCircle, Sparkles, AlertCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const LeaveRequest = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    reason: '',
    leaveType: 'personal'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate dates
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      toast.error('Start date cannot be in the past');
      return;
    }

    if (end < start) {
      toast.error('End date must be after start date');
      return;
    }

    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    if (daysDiff > 7) {
      toast.error('Leave cannot exceed 7 days');
      return;
    }

    setLoading(true);

    try {
      // Step 1: Submit leave request
      const leaveResponse = await leaveAPI.submit(formData);
      const leaveRequest = leaveResponse.data.data;
      
      toast.success('Leave request submitted successfully!');

      // Step 2: Analyze learning gaps
      setAnalyzing(true);
      toast.loading('Analyzing learning gaps...', { id: 'analyze' });
      
      await leaveAPI.analyzeGaps(leaveRequest._id);
      toast.success('Learning gaps analyzed!', { id: 'analyze' });

      // Step 3: Generate tests
      toast.loading('Generating personalized tests...', { id: 'tests' });
      await testAPI.generate(leaveRequest._id);
      toast.success('Tests generated successfully!', { id: 'tests' });

      // Redirect to dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);

    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit leave request';
      toast.error(message);
      console.error(error);
    } finally {
      setLoading(false);
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto"
      >
        {/* Back Button */}
        <button
          onClick={() => navigate('/student')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Back to Dashboard</span>
        </button>

        {/* Hero Header */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 md:p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-10 rounded-full"></div>
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white opacity-10 rounded-full"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                <Send className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">Request Leave</h1>
                <p className="text-blue-100">Submit your leave request and complete assessments for approval</p>
              </div>
            </div>
          </div>
        </div>

        {/* Information Card - Enhanced */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border border-indigo-100 rounded-2xl p-5 mb-6 shadow-lg"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <Sparkles className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-3">How it works:</h3>
              <ol className="space-y-2">
                {[
                  'Submit your leave request with dates and reason',
                  'System identifies missed lectures and topics',
                  'AI generates personalized tests (MCQ + Coding)',
                  'Complete all tests with passing scores',
                  'Automatic approval or faculty review based on performance'
                ].map((step, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-gray-700">
                    <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </motion.div>

        {/* Leave Request Form - Enhanced */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Date Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  Start Date
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  End Date
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
                  required
                  min={formData.startDate || new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            {/* Leave Type */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                Leave Type
              </label>
              <select
                name="leaveType"
                value={formData.leaveType}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
                required
              >
                <option value="medical">🏥 Medical</option>
                <option value="personal">👤 Personal</option>
                <option value="family">👨‍👩‍👧 Family</option>
                <option value="emergency">🚨 Emergency</option>
                <option value="other">📝 Other</option>
              </select>
            </div>

            {/* Reason */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                Reason for Leave
              </label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors h-32 resize-none"
                placeholder="Please provide a detailed reason for your leave request..."
                required
                maxLength={500}
              ></textarea>
              <div className="flex justify-between items-center mt-2">
                <p className="text-xs text-gray-400">Be specific to help with faster approval</p>
                <p className={`text-xs font-medium ${formData.reason.length > 400 ? 'text-amber-500' : 'text-gray-400'}`}>
                  {formData.reason.length}/500
                </p>
              </div>
            </div>

            {/* Duration Info */}
            {formData.startDate && formData.endDate && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Leave Duration: {Math.ceil((new Date(formData.endDate) - new Date(formData.startDate)) / (1000 * 60 * 60 * 24)) + 1} day(s)
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(formData.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} 
                      {' → '}
                      {new Date(formData.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate('/student')}
                className="flex-1 px-6 py-3.5 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-300"
                disabled={loading || analyzing}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                disabled={loading || analyzing}
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    {analyzing ? 'Processing...' : 'Submitting...'}
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Request
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Loading State - Enhanced */}
        {(loading || analyzing) && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-white rounded-2xl shadow-xl border border-gray-100 p-6"
          >
            <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              Processing your request...
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-200">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <span className="text-gray-900 font-medium">Leave request submitted</span>
                  <div className="w-full h-1.5 bg-emerald-100 rounded-full mt-1">
                    <div className="h-full bg-emerald-500 rounded-full w-full"></div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                {analyzing ? (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-200">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                    <AlertCircle className="w-4 h-4 text-gray-400" />
                  </div>
                )}
                <div className="flex-1">
                  <span className={analyzing ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                    Analyzing learning gaps
                  </span>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full mt-1">
                    <div className={`h-full rounded-full transition-all duration-500 ${analyzing ? 'bg-indigo-500 w-1/2 animate-pulse' : 'bg-gray-200 w-0'}`}></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex-1">
                  <span className="text-gray-400">Generating AI-powered tests</span>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full mt-1">
                    <div className="h-full bg-gray-200 rounded-full w-0"></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default LeaveRequest;
