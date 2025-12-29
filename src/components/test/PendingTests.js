import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Code2,
  Clock,
  AlertTriangle,
  Play,
  CheckCircle,
  XCircle,
  Target,
  Trophy,
  Loader2
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const PendingTests = ({ darkMode = false }) => {
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingTests();
  }, []);

  const fetchPendingTests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/tests/my-tests`, {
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

  const pendingTests = tests.filter(t => t.status === 'pending');
  const completedTests = tests.filter(t => t.status === 'completed');

  if (loading) {
    return (
      <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-sm mb-6`}>
        <div className="flex items-center justify-center py-8">
          <Loader2 className={`w-6 h-6 animate-spin ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-xl overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg mb-6`}>
      <div className={`px-6 py-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
        <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'} flex items-center gap-2`}>
          <BookOpen className="w-5 h-5 text-blue-500" />
          Leave Approval Tests
        </h2>
      </div>

      <div className="p-4">
        {/* No Tests Message */}
        {tests.length === 0 && (
          <div className={`text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium mb-2">No Tests Assigned Yet</p>
            <p className="text-sm">
              Tests will appear here after you submit a leave request.
            </p>
          </div>
        )}

        {/* Pending Tests */}
        {pendingTests.length > 0 && (
          <div className="mb-4">
            <p className={`text-sm font-medium mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Pending Tests ({pendingTests.length})
            </p>
            <div className="space-y-3">
              {pendingTests.map((test) => (
                <TestCard
                  key={test._id}
                  test={test}
                  darkMode={darkMode}
                  onStart={() => navigate(`/student/test/${test._id}`)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Completed Tests */}
        {completedTests.length > 0 && (
          <div>
            <p className={`text-sm font-medium mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Completed Tests ({completedTests.length})
            </p>
            <div className="space-y-3">
              {completedTests.slice(0, 3).map((test) => (
                <CompletedTestCard
                  key={test._id}
                  test={test}
                  darkMode={darkMode}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const TestCard = ({ test, darkMode, onStart }) => {
  const getTypeIcon = () => {
    switch (test.type) {
      case 'mcq':
        return <BookOpen className="w-5 h-5 text-indigo-500" />;
      case 'coding':
        return <Code2 className="w-5 h-5 text-purple-500" />;
      default:
        return <Target className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className={`p-4 rounded-lg border ${
        darkMode 
          ? 'border-gray-700 bg-gray-750 hover:border-indigo-500/50' 
          : 'border-gray-200 hover:border-indigo-300'
      } transition-colors`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
            {getTypeIcon()}
          </div>
          <div>
            <h3 className={`font-medium ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              {test.title || 'Leave Approval Test'}
            </h3>
            <div className="flex items-center gap-3 mt-1">
              <span className={`text-xs flex items-center gap-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                <Clock className="w-3 h-3" />
                {test.timeLimit || 30} mins
              </span>
              <span className={`text-xs flex items-center gap-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                <Target className="w-3 h-3" />
                {test.questions?.length || 0} questions
              </span>
              {test.proctoring?.tabSwitchLimit && (
                <span className={`text-xs flex items-center gap-1 ${darkMode ? 'text-orange-400' : 'text-orange-500'}`}>
                  <AlertTriangle className="w-3 h-3" />
                  Proctored
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={onStart}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 text-sm font-medium"
        >
          <Play className="w-4 h-4" />
          Start Test
        </button>
      </div>
    </motion.div>
  );
};

const CompletedTestCard = ({ test, darkMode }) => {
  const passed = test.attempt?.score >= (test.passingScore || 60);

  return (
    <div className={`p-4 rounded-lg border ${
      darkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-200'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${
            passed 
              ? 'bg-green-500/20' 
              : 'bg-red-500/20'
          }`}>
            {passed ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <XCircle className="w-5 h-5 text-red-500" />
            )}
          </div>
          <div>
            <h3 className={`font-medium ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              {test.title || 'Leave Approval Test'}
            </h3>
            <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Completed on {new Date(test.attempt?.submittedAt || test.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${
            passed 
              ? 'bg-green-500/20 text-green-500' 
              : 'bg-red-500/20 text-red-500'
          }`}>
            <Trophy className="w-4 h-4" />
            <span className="font-semibold">{test.attempt?.score || 0}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PendingTests;
