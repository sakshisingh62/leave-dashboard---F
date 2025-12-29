import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import useProctoring from '../hooks/useProctoring';
import MCQTest from '../components/test/MCQTest';
import CodingTest from '../components/test/CodingTest';
import ProctoringWarning, { ProctoringStatusBar, FocusOverlay } from '../components/test/ProctoringWarning';
import {
  BookOpen,
  Code2,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Play,
  Shield,
  Loader2,
  ArrowRight,
  Trophy,
  Target,
  BarChart3
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const TestTakingPage = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const { darkMode } = useTheme();
  useAuth(); // Ensure user is authenticated
  
  const [test, setTest] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentRound, setCurrentRound] = useState('mcq'); // 'mcq' or 'coding'
  const [testStarted, setTestStarted] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [results, setResults] = useState(null);
  const [currentWarning, setCurrentWarning] = useState(null);
  const [showProctoringDetails, setShowProctoringDetails] = useState(false);

  // Proctoring
  const proctoring = useProctoring({
    enabled: testStarted && !testCompleted,
    tabSwitchLimit: test?.proctoring?.tabSwitchLimit || 3,
    copyPasteAllowed: test?.proctoring?.copyPasteAllowed || false,
    fullScreenRequired: test?.proctoring?.fullScreenRequired || false,
    attemptId: attempt?._id,
    onWarning: (warning) => {
      setCurrentWarning(warning);
    },
    onLimitExceeded: async () => {
      // Auto-submit test when limit exceeded
      await handleAutoSubmit();
    }
  });

  // Fetch test data
  useEffect(() => {
    const fetchTest = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/tests/${testId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch test');
        }

        const data = await response.json();
        setTest(data.test);
        
        // Check if there's an existing attempt
        if (data.attempt) {
          setAttempt(data.attempt);
          setTestStarted(true);
          if (data.attempt.status === 'completed') {
            setTestCompleted(true);
            setResults(data.attempt);
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTest();
  }, [testId]);

  // Start test
  const startTest = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/tests/${testId}/start`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to start test');
      }

      const data = await response.json();
      setAttempt(data.attempt);
      setTestStarted(true);
      
      // Enter fullscreen if required
      if (test?.proctoring?.fullScreenRequired) {
        proctoring.enterFullScreen();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Submit answer
  const submitAnswer = async (questionId, answer) => {
    if (!attempt) return;

    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/tests/attempt/${attempt._id}/answer`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ questionId, answer })
      });
    } catch (err) {
      console.error('Failed to save answer:', err);
    }
  };

  // Run code for testing
  const runCode = async (code, language, testCases, problemId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/tests/execute`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ code, language, testCases, problemId })
      });

      if (!response.ok) {
        throw new Error('Failed to run code');
      }

      return await response.json();
    } catch (err) {
      return { error: err.message, results: [] };
    }
  };

  // Submit MCQ answers
  const submitMCQ = async (answers) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/tests/attempt/${attempt._id}/submit-mcq`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          answers,
          proctorData: proctoring.getSummary()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit MCQ');
      }

      const data = await response.json();
      
      // Check if there's a coding round
      if (test?.type === 'combined' || test?.rounds?.includes('coding')) {
        setCurrentRound('coding');
      } else {
        // Test completed
        setTestCompleted(true);
        setResults(data);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Submit coding solutions
  const submitCoding = async (submissions) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/tests/attempt/${attempt._id}/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          submissions,
          proctorData: proctoring.getSummary()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit test');
      }

      const data = await response.json();
      setTestCompleted(true);
      setResults(data);
      proctoring.exitFullScreen();
    } catch (err) {
      setError(err.message);
    }
  };

  // Handle timeout
  const handleTimeout = async () => {
    await handleAutoSubmit();
  };

  // Auto-submit when time runs out or violations exceeded
  const handleAutoSubmit = async () => {
    if (currentRound === 'mcq') {
      await submitMCQ({});
    } else {
      await submitCoding([]);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <Loader2 className={`w-12 h-12 animate-spin mx-auto mb-4 ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
          <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Loading test...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className={`text-center p-8 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg max-w-md`}>
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            Error Loading Test
          </h2>
          <p className={`mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{error}</p>
          <button
            onClick={() => navigate('/student/dashboard')}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Test completed - show results
  if (testCompleted && results) {
    return <TestResults results={results} darkMode={darkMode} onBack={() => navigate('/student/dashboard')} />;
  }

  // Test not started - show instructions
  if (!testStarted) {
    return (
      <TestInstructions 
        test={test} 
        darkMode={darkMode} 
        onStart={startTest}
        onCancel={() => navigate('/student/dashboard')}
      />
    );
  }

  // Test in progress
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Proctoring Warning */}
      <ProctoringWarning
        warning={currentWarning}
        onDismiss={() => setCurrentWarning(null)}
        darkMode={darkMode}
        tabSwitchesRemaining={proctoring.tabSwitchesRemaining}
      />

      {/* Proctoring Status Bar */}
      <ProctoringStatusBar
        summary={proctoring.getSummary()}
        darkMode={darkMode}
        showDetails={showProctoringDetails}
        onToggleDetails={() => setShowProctoringDetails(!showProctoringDetails)}
      />

      {/* Focus Overlay */}
      <FocusOverlay
        visible={proctoring.isBlurred && testStarted}
        darkMode={darkMode}
        onReturnToTest={() => window.focus()}
        message="Leaving the test window has been recorded. Please return immediately."
      />

      {/* Test Content */}
      {currentRound === 'mcq' ? (
        <MCQTest
          questions={test?.questions?.filter(q => q.type === 'mcq') || []}
          timeLimit={test?.timeLimit || 30}
          onSubmit={submitMCQ}
          onTimeout={handleTimeout}
          onAnswer={submitAnswer}
          attemptId={attempt?._id}
          proctoring={test?.proctoring}
        />
      ) : (
        <CodingTest
          problems={test?.questions?.filter(q => q.type === 'coding') || []}
          timeLimit={test?.codingTimeLimit || 60}
          onSubmit={submitCoding}
          onTimeout={handleTimeout}
          onRunCode={runCode}
          attemptId={attempt?._id}
          proctoring={test?.proctoring}
        />
      )}
    </div>
  );
};

// Test Instructions Component
const TestInstructions = ({ test, darkMode, onStart, onCancel }) => {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`max-w-2xl w-full rounded-2xl shadow-xl overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            {test?.type === 'mcq' ? (
              <BookOpen className="w-8 h-8" />
            ) : test?.type === 'coding' ? (
              <Code2 className="w-8 h-8" />
            ) : (
              <Target className="w-8 h-8" />
            )}
            <h1 className="text-2xl font-bold">{test?.title || 'Leave Approval Test'}</h1>
          </div>
          <p className="text-white/80">
            Complete this test to proceed with your leave request
          </p>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Test Info */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex items-center gap-2 mb-1">
                <Clock className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Duration</span>
              </div>
              <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {test?.timeLimit || 30} minutes
              </p>
            </div>
            <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex items-center gap-2 mb-1">
                <Target className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Questions</span>
              </div>
              <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {test?.questions?.length || 0} questions
              </p>
            </div>
            <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex items-center gap-2 mb-1">
                <Trophy className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Passing Score</span>
              </div>
              <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {test?.passingScore || 60}%
              </p>
            </div>
            <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex items-center gap-2 mb-1">
                <BarChart3 className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Difficulty</span>
              </div>
              <p className={`font-semibold capitalize ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {test?.difficulty || 'Medium'}
              </p>
            </div>
          </div>

          {/* Instructions */}
          <div className={`p-4 rounded-lg mb-6 ${darkMode ? 'bg-gray-700/50' : 'bg-blue-50'}`}>
            <h3 className={`font-semibold mb-3 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              <AlertTriangle className="w-4 h-4 text-blue-500" />
              Important Instructions
            </h3>
            <ul className={`space-y-2 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                Once started, the timer cannot be paused or reset.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                Do not switch tabs or windows during the test - this will be recorded.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                Switching tabs more than {test?.proctoring?.tabSwitchLimit || 3} times will auto-submit your test.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                Copy-paste is {test?.proctoring?.copyPasteAllowed ? 'allowed' : 'disabled'} during this test.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                Ensure stable internet connection throughout the test.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                Your progress is auto-saved after each question.
              </li>
            </ul>
          </div>

          {/* Proctoring Notice */}
          <div className={`p-4 rounded-lg mb-6 border ${darkMode ? 'border-orange-500/30 bg-orange-500/10' : 'border-orange-200 bg-orange-50'}`}>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-orange-500 mt-0.5" />
              <div>
                <h4 className={`font-medium ${darkMode ? 'text-orange-400' : 'text-orange-700'}`}>
                  Proctoring Enabled
                </h4>
                <p className={`text-sm mt-1 ${darkMode ? 'text-orange-300/80' : 'text-orange-600'}`}>
                  This test is monitored for suspicious activity. Any violations will be reported to your teacher.
                </p>
              </div>
            </div>
          </div>

          {/* Agreement */}
          <label className={`flex items-start gap-3 p-4 rounded-lg cursor-pointer ${darkMode ? 'bg-gray-700 hover:bg-gray-650' : 'bg-gray-50 hover:bg-gray-100'}`}>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 w-4 h-4 text-indigo-600 rounded"
            />
            <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              I have read and understood the instructions. I agree to the proctoring terms and will not engage in any form of cheating.
            </span>
          </label>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={onCancel}
              className={`flex-1 py-3 rounded-lg transition-colors ${
                darkMode 
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Cancel
            </button>
            <button
              onClick={onStart}
              disabled={!agreed}
              className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${
                agreed
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-gray-400 text-gray-200 cursor-not-allowed'
              }`}
            >
              <Play className="w-4 h-4" />
              Start Test
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// Test Results Component
const TestResults = ({ results, darkMode, onBack }) => {
  const passed = results?.score >= (results?.passingScore || 60);

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`max-w-lg w-full rounded-2xl shadow-xl overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
      >
        {/* Result Header */}
        <div className={`p-8 text-center ${passed ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gradient-to-r from-red-500 to-orange-500'}`}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center"
          >
            {passed ? (
              <CheckCircle className="w-12 h-12 text-white" />
            ) : (
              <XCircle className="w-12 h-12 text-white" />
            )}
          </motion.div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {passed ? 'Congratulations!' : 'Test Not Passed'}
          </h1>
          <p className="text-white/80">
            {passed 
              ? 'You have successfully passed the test.' 
              : 'You did not meet the passing criteria.'}
          </p>
        </div>

        {/* Score Details */}
        <div className="p-6">
          {/* Score Circle */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke={darkMode ? '#374151' : '#e5e7eb'}
                  strokeWidth="8"
                  fill="none"
                />
                <motion.circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke={passed ? '#10b981' : '#ef4444'}
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  initial={{ strokeDasharray: '0 352' }}
                  animate={{ strokeDasharray: `${(results?.score || 0) * 3.52} 352` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}
                  >
                    {results?.score || 0}%
                  </motion.span>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Score</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className={`grid grid-cols-3 gap-4 p-4 rounded-lg mb-6 ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
            <div className="text-center">
              <p className={`text-2xl font-bold text-green-500`}>{results?.correctAnswers || 0}</p>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Correct</p>
            </div>
            <div className="text-center">
              <p className={`text-2xl font-bold text-red-500`}>{results?.wrongAnswers || 0}</p>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Wrong</p>
            </div>
            <div className="text-center">
              <p className={`text-2xl font-bold ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {results?.totalQuestions || 0}
              </p>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total</p>
            </div>
          </div>

          {/* Proctoring Summary */}
          {results?.proctorData && (
            <div className={`p-4 rounded-lg mb-6 ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
              <h3 className={`text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Proctoring Summary
              </h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className={darkMode ? 'text-gray-400' : 'text-gray-500'}>
                  Tab Switches: <span className={results.proctorData.tabSwitches > 0 ? 'text-orange-500' : 'text-green-500'}>
                    {results.proctorData.tabSwitches || 0}
                  </span>
                </div>
                <div className={darkMode ? 'text-gray-400' : 'text-gray-500'}>
                  Risk Score: <span className={results.proctorData.riskScore > 50 ? 'text-red-500' : 'text-green-500'}>
                    {results.proctorData.riskScore || 0}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Message */}
          <p className={`text-center mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {passed 
              ? 'Your leave request will be processed shortly.'
              : 'Please contact your teacher for further assistance.'}
          </p>

          {/* Action */}
          <button
            onClick={onBack}
            className="w-full py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
          >
            Return to Dashboard
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default TestTakingPage;
