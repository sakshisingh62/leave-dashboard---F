import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Code2,
  Users,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Trash2,
  RefreshCw,
  Play,
  FileText,
  BarChart3,
  Shield,
  Loader2,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Target
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const TestManagement = ({ darkMode = false }) => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTest, setSelectedTest] = useState(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch tests
  useEffect(() => {
    fetchTests();
    fetchPendingLeaves();
  }, []);

  const fetchTests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/tests`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setTests(data.tests || []);
    } catch (error) {
      console.error('Failed to fetch tests:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingLeaves = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/leaves?status=pending`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setPendingLeaves(data.leaveRequests || []);
    } catch (error) {
      console.error('Failed to fetch pending leaves:', error);
    }
  };

  const generateTest = async (leaveId, topics) => {
    setGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/tests/generate/${leaveId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ topics })
      });

      if (!response.ok) throw new Error('Failed to generate test');

      const data = await response.json();
      setTests(prev => [data.test, ...prev]);
      setShowGenerateModal(false);
      fetchPendingLeaves();
    } catch (error) {
      console.error('Failed to generate test:', error);
    } finally {
      setGenerating(false);
    }
  };

  const deleteTest = async (testId) => {
    if (!window.confirm('Are you sure you want to delete this test?')) return;

    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/tests/${testId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setTests(prev => prev.filter(t => t._id !== testId));
    } catch (error) {
      console.error('Failed to delete test:', error);
    }
  };

  const filteredTests = tests.filter(test => {
    const matchesFilter = filter === 'all' || test.status === filter;
    const matchesSearch = test.student?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         test.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className={`p-6 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            Test Management
          </h1>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Generate and manage leave approval tests
          </p>
        </div>
        <button
          onClick={() => setShowGenerateModal(true)}
          disabled={pendingLeaves.length === 0}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Sparkles className="w-4 h-4" />
          Generate Test
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={<FileText className="w-5 h-5 text-indigo-500" />}
          label="Total Tests"
          value={tests.length}
          darkMode={darkMode}
        />
        <StatCard
          icon={<Clock className="w-5 h-5 text-yellow-500" />}
          label="Pending"
          value={tests.filter(t => t.status === 'pending').length}
          darkMode={darkMode}
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5 text-green-500" />}
          label="Completed"
          value={tests.filter(t => t.status === 'completed').length}
          darkMode={darkMode}
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5 text-orange-500" />}
          label="Flagged"
          value={tests.filter(t => t.flaggedForReview).length}
          darkMode={darkMode}
        />
      </div>

      {/* Filters */}
      <div className={`flex flex-wrap items-center gap-4 mb-6 p-4 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
        <div className="relative flex-1 min-w-[200px]">
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
          <input
            type="text"
            placeholder="Search by student or test name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
              darkMode 
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400'
            }`}
          />
        </div>
        <div className="flex gap-2">
          {['all', 'pending', 'in-progress', 'completed'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-indigo-600 text-white'
                  : darkMode
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1).replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Tests List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className={`w-8 h-8 animate-spin ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
        </div>
      ) : filteredTests.length === 0 ? (
        <div className={`text-center py-12 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <FileText className={`w-12 h-12 mx-auto mb-3 ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} />
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {searchQuery || filter !== 'all' ? 'No tests match your filters' : 'No tests generated yet'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTests.map((test) => (
            <TestCard
              key={test._id}
              test={test}
              darkMode={darkMode}
              onView={() => setSelectedTest(test)}
              onDelete={() => deleteTest(test._id)}
            />
          ))}
        </div>
      )}

      {/* Generate Test Modal */}
      <AnimatePresence>
        {showGenerateModal && (
          <GenerateTestModal
            darkMode={darkMode}
            pendingLeaves={pendingLeaves}
            onClose={() => setShowGenerateModal(false)}
            onGenerate={generateTest}
            generating={generating}
          />
        )}
      </AnimatePresence>

      {/* Test Details Modal */}
      <AnimatePresence>
        {selectedTest && (
          <TestDetailsModal
            test={selectedTest}
            darkMode={darkMode}
            onClose={() => setSelectedTest(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ icon, label, value, darkMode }) => (
  <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
        {icon}
      </div>
      <div>
        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</p>
        <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{value}</p>
      </div>
    </div>
  </div>
);

// Test Card Component
const TestCard = ({ test, darkMode, onView, onDelete }) => {
  const [expanded, setExpanded] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-500 bg-green-500/10';
      case 'in-progress': return 'text-blue-500 bg-blue-500/10';
      case 'pending': return 'text-yellow-500 bg-yellow-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  return (
    <motion.div
      layout
      className={`rounded-xl overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-sm`}
    >
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              {test.type === 'mcq' ? (
                <BookOpen className="w-5 h-5 text-indigo-500" />
              ) : test.type === 'coding' ? (
                <Code2 className="w-5 h-5 text-purple-500" />
              ) : (
                <Target className="w-5 h-5 text-blue-500" />
              )}
            </div>
            <div>
              <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {test.title || `Test for Leave #${test.leaveRequest?._id?.slice(-6)}`}
              </h3>
              <div className="flex items-center gap-3 mt-1">
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {test.student?.name || 'Unknown Student'}
                </span>
                <span className={`px-2 py-0.5 text-xs font-medium rounded ${getStatusColor(test.status)}`}>
                  {test.status}
                </span>
                {test.flaggedForReview && (
                  <span className="px-2 py-0.5 text-xs font-medium rounded text-red-500 bg-red-500/10 flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    Flagged
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onView}
              className={`p-2 rounded-lg transition-colors ${
                darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
              }`}
            >
              <Eye className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
            </button>
            <button
              onClick={onDelete}
              className={`p-2 rounded-lg transition-colors hover:bg-red-500/10`}
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </button>
            <button
              onClick={() => setExpanded(!expanded)}
              className={`p-2 rounded-lg transition-colors ${
                darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
              }`}
            >
              {expanded ? (
                <ChevronUp className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              ) : (
                <ChevronDown className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Questions</p>
                  <p className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {test.questions?.length || 0}
                  </p>
                </div>
                <div>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Time Limit</p>
                  <p className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {test.timeLimit || 30} mins
                  </p>
                </div>
                <div>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Score</p>
                  <p className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {test.attempt?.score !== undefined ? `${test.attempt.score}%` : '-'}
                  </p>
                </div>
                <div>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Created</p>
                  <p className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {new Date(test.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {test.attempt?.proctorData && (
                <div className={`mt-4 p-3 rounded-lg ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <p className={`text-xs font-medium mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Proctoring Data
                  </p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
                      Tab Switches: <span className={test.attempt.proctorData.tabSwitches > 0 ? 'text-orange-500' : 'text-green-500'}>
                        {test.attempt.proctorData.tabSwitches || 0}
                      </span>
                    </span>
                    <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
                      Risk Score: <span className={test.attempt.proctorData.riskScore > 50 ? 'text-red-500' : 'text-green-500'}>
                        {test.attempt.proctorData.riskScore || 0}%
                      </span>
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Generate Test Modal
const GenerateTestModal = ({ darkMode, pendingLeaves, onClose, onGenerate, generating }) => {
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [topics, setTopics] = useState([]);
  const [newTopic, setNewTopic] = useState('');

  const addTopic = () => {
    if (newTopic.trim() && !topics.includes(newTopic.trim())) {
      setTopics([...topics, newTopic.trim()]);
      setNewTopic('');
    }
  };

  const removeTopic = (topic) => {
    setTopics(topics.filter(t => t !== topic));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className={`w-full max-w-lg rounded-xl shadow-2xl overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
      >
        <div className={`p-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/20">
              <Sparkles className="w-6 h-6 text-indigo-500" />
            </div>
            <div>
              <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                Generate AI Test
              </h3>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Create a test for leave approval
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Leave Selection */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Select Leave Request
            </label>
            <select
              value={selectedLeave?._id || ''}
              onChange={(e) => setSelectedLeave(pendingLeaves.find(l => l._id === e.target.value))}
              className={`w-full px-4 py-2 rounded-lg border ${
                darkMode 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-200 text-gray-800'
              }`}
            >
              <option value="">Choose a leave request...</option>
              {pendingLeaves.map((leave) => (
                <option key={leave._id} value={leave._id}>
                  {leave.student?.name} - {leave.reason} ({new Date(leave.startDate).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>

          {/* Topics */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Topics to Cover
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTopic()}
                placeholder="Enter a topic..."
                className={`flex-1 px-4 py-2 rounded-lg border ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400'
                }`}
              />
              <button
                onClick={addTopic}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {topics.map((topic) => (
                <span
                  key={topic}
                  className={`px-3 py-1 rounded-full text-sm flex items-center gap-2 ${
                    darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {topic}
                  <button onClick={() => removeTopic(topic)} className="hover:text-red-500">
                    <XCircle className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className={`p-6 border-t ${darkMode ? 'border-gray-700' : 'border-gray-100'} flex gap-3`}>
          <button
            onClick={onClose}
            className={`flex-1 py-2.5 rounded-lg transition-colors ${
              darkMode 
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Cancel
          </button>
          <button
            onClick={() => onGenerate(selectedLeave._id, topics)}
            disabled={!selectedLeave || generating}
            className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Test
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Test Details Modal
const TestDetailsModal = ({ test, darkMode, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className={`w-full max-w-2xl max-h-[80vh] rounded-xl shadow-2xl overflow-hidden flex flex-col ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
      >
        <div className={`p-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            Test Details
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Test Info */}
          <div className={`p-4 rounded-lg mb-6 ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Student</p>
                <p className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {test.student?.name}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Status</p>
                <p className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {test.status}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Score</p>
                <p className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {test.attempt?.score !== undefined ? `${test.attempt.score}%` : 'Not attempted'}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Duration</p>
                <p className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {test.timeLimit} minutes
                </p>
              </div>
            </div>
          </div>

          {/* Questions */}
          <h4 className={`font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Questions ({test.questions?.length || 0})
          </h4>
          <div className="space-y-3">
            {test.questions?.map((q, index) => (
              <div key={index} className={`p-4 rounded-lg border ${darkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    q.type === 'mcq' ? 'bg-indigo-500/20 text-indigo-500' :
                    q.type === 'coding' ? 'bg-purple-500/20 text-purple-500' :
                    'bg-blue-500/20 text-blue-500'
                  }`}>
                    {q.type?.toUpperCase()}
                  </span>
                  <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    {q.points || 10} points
                  </span>
                </div>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {q.question || q.text || q.title}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className={`p-4 border-t ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <button
            onClick={onClose}
            className={`w-full py-2.5 rounded-lg transition-colors ${
              darkMode 
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default TestManagement;
