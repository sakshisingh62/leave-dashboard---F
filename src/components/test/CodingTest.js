import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import {
  Clock,
  Play,
  Send,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Code2,
  Terminal,
  FileCode,
  Loader2,
  Eye,
  EyeOff,
  RotateCcw
} from 'lucide-react';

const CodingTest = ({
  problems = [],
  timeLimit = 60, // minutes
  onSubmit,
  onTimeout,
  onRunCode,
  attemptId,
  proctoring = {}
}) => {
  const { darkMode } = useTheme();
  const [currentProblem, setCurrentProblem] = useState(0);
  const [code, setCode] = useState({});
  const [language, setLanguage] = useState({});
  const [timeLeft, setTimeLeft] = useState(timeLimit * 60);
  const [testResults, setTestResults] = useState({});
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOutput, setShowOutput] = useState(true);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const textareaRef = useRef(null);

  const languages = [
    { id: 'python', name: 'Python 3', extension: '.py' },
    { id: 'javascript', name: 'JavaScript', extension: '.js' },
    { id: 'java', name: 'Java', extension: '.java' },
    { id: 'cpp', name: 'C++', extension: '.cpp' },
    { id: 'c', name: 'C', extension: '.c' }
  ];

  // Initialize code for each problem
  useEffect(() => {
    const initialCode = {};
    const initialLang = {};
    problems.forEach((problem, index) => {
      initialCode[index] = problem.starterCode || getDefaultTemplate(problem.defaultLanguage || 'python');
      initialLang[index] = problem.defaultLanguage || 'python';
    });
    setCode(initialCode);
    setLanguage(initialLang);
  }, [problems]);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onTimeout?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onTimeout]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (timeLeft <= 60) return 'text-red-500';
    if (timeLeft <= 300) return 'text-orange-500';
    return darkMode ? 'text-green-400' : 'text-green-600';
  };

  const getDefaultTemplate = (lang) => {
    const templates = {
      python: `# Write your solution here\ndef solution():\n    pass\n\n# Read input and call solution\nif __name__ == "__main__":\n    solution()`,
      javascript: `// Write your solution here\nfunction solution() {\n    \n}\n\n// Call solution\nsolution();`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your solution here\n    }\n}`,
      cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    \n    return 0;\n}`,
      c: `#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    \n    return 0;\n}`
    };
    return templates[lang] || templates.python;
  };

  const handleCodeChange = (value) => {
    setCode(prev => ({
      ...prev,
      [currentProblem]: value
    }));
  };

  const handleLanguageChange = (lang) => {
    setLanguage(prev => ({
      ...prev,
      [currentProblem]: lang
    }));
    // Update code with new language template if empty or default
    const currentCode = code[currentProblem] || '';
    if (!currentCode || currentCode === getDefaultTemplate(language[currentProblem])) {
      setCode(prev => ({
        ...prev,
        [currentProblem]: getDefaultTemplate(lang)
      }));
    }
  };

  const resetCode = () => {
    const problem = problems[currentProblem];
    setCode(prev => ({
      ...prev,
      [currentProblem]: problem?.starterCode || getDefaultTemplate(language[currentProblem])
    }));
  };

  const runCode = async () => {
    setIsRunning(true);
    setShowOutput(true);
    try {
      const problem = problems[currentProblem];
      const result = await onRunCode?.(
        code[currentProblem],
        language[currentProblem],
        problem.testCases?.filter(tc => !tc.isHidden) || [],
        problem._id
      );
      setTestResults(prev => ({
        ...prev,
        [currentProblem]: result
      }));
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [currentProblem]: {
          error: error.message,
          results: []
        }
      }));
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const submissions = problems.map((problem, index) => ({
        problemId: problem._id,
        code: code[index],
        language: language[index]
      }));
      await onSubmit?.(submissions);
    } finally {
      setIsSubmitting(false);
      setShowConfirmSubmit(false);
    }
  };

  const problem = problems[currentProblem];
  const currentResults = testResults[currentProblem];

  // Handle Tab key in textarea
  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newCode = code[currentProblem].substring(0, start) + '    ' + code[currentProblem].substring(end);
      handleCodeChange(newCode);
      // Set cursor position after tab
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 4;
      }, 0);
    }
  };

  const completedCount = Object.keys(code).filter(k => code[k] && code[k] !== getDefaultTemplate(language[k])).length;

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`sticky top-0 z-10 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b shadow-sm`}>
        <div className="max-w-full mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                <Code2 className="w-5 h-5 text-indigo-500" />
                <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  Coding Test
                </span>
              </div>
              
              {/* Problem Tabs */}
              <div className="flex gap-2">
                {problems.map((p, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentProblem(index)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      currentProblem === index
                        ? 'bg-indigo-600 text-white'
                        : code[index] && code[index] !== getDefaultTemplate(language[index])
                        ? darkMode
                          ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                        : darkMode
                        ? 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Problem {index + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Timer */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              timeLeft <= 60 
                ? 'bg-red-500/20 animate-pulse' 
                : darkMode ? 'bg-gray-700' : 'bg-gray-100'
            }`}>
              <Clock className={`w-5 h-5 ${getTimeColor()}`} />
              <span className={`font-mono font-bold text-lg ${getTimeColor()}`}>
                {formatTime(timeLeft)}
              </span>
            </div>

            <button
              onClick={() => setShowConfirmSubmit(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Submit All
            </button>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-64px)]">
        {/* Problem Description Panel */}
        <div className={`w-1/2 overflow-y-auto border-r ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className="p-6">
            {/* Problem Header */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  {problem?.title || `Problem ${currentProblem + 1}`}
                </h2>
                {problem?.difficulty && (
                  <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                    problem.difficulty === 'hard' 
                      ? 'bg-red-500/20 text-red-500'
                      : problem.difficulty === 'medium'
                      ? 'bg-yellow-500/20 text-yellow-500'
                      : 'bg-green-500/20 text-green-500'
                  }`}>
                    {problem.difficulty}
                  </span>
                )}
                {problem?.points && (
                  <span className={`px-2 py-0.5 text-xs font-medium rounded ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                    {problem.points} points
                  </span>
                )}
              </div>
            </div>

            {/* Problem Description */}
            <div className={`prose max-w-none ${darkMode ? 'prose-invert' : ''}`}>
              <div className={`mb-6 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                <h3 className={`text-lg font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  Description
                </h3>
                <p className="whitespace-pre-wrap">{problem?.description || problem?.question}</p>
              </div>

              {/* Input/Output Format */}
              {problem?.inputFormat && (
                <div className="mb-4">
                  <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                    Input Format
                  </h4>
                  <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>{problem.inputFormat}</p>
                </div>
              )}

              {problem?.outputFormat && (
                <div className="mb-4">
                  <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                    Output Format
                  </h4>
                  <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>{problem.outputFormat}</p>
                </div>
              )}

              {/* Constraints */}
              {problem?.constraints && (
                <div className="mb-6">
                  <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                    Constraints
                  </h4>
                  <ul className={`list-disc pl-5 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    {problem.constraints.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Sample Test Cases */}
              <div className="mb-6">
                <h4 className={`font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  Sample Test Cases
                </h4>
                {problem?.testCases?.filter(tc => !tc.isHidden).map((tc, index) => (
                  <div key={index} className={`mb-4 rounded-lg overflow-hidden border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <div className={`px-4 py-2 text-sm font-medium ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                      Example {index + 1}
                    </div>
                    <div className="p-4 grid grid-cols-2 gap-4">
                      <div>
                        <label className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          Input
                        </label>
                        <pre className={`mt-1 p-3 rounded text-sm font-mono ${darkMode ? 'bg-gray-900 text-gray-300' : 'bg-gray-50 text-gray-700'}`}>
                          {tc.input}
                        </pre>
                      </div>
                      <div>
                        <label className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          Expected Output
                        </label>
                        <pre className={`mt-1 p-3 rounded text-sm font-mono ${darkMode ? 'bg-gray-900 text-gray-300' : 'bg-gray-50 text-gray-700'}`}>
                          {tc.expectedOutput}
                        </pre>
                      </div>
                    </div>
                    {tc.explanation && (
                      <div className={`px-4 pb-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        <span className="text-xs font-medium">Explanation: </span>
                        <span className="text-sm">{tc.explanation}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Code Editor Panel */}
        <div className="w-1/2 flex flex-col">
          {/* Editor Header */}
          <div className={`flex items-center justify-between px-4 py-2 border-b ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
            <div className="flex items-center gap-3">
              <select
                value={language[currentProblem] || 'python'}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  darkMode 
                    ? 'bg-gray-700 text-gray-300 border-gray-600' 
                    : 'bg-gray-100 text-gray-700 border-gray-200'
                } border`}
              >
                {languages.map(lang => (
                  <option key={lang.id} value={lang.id}>{lang.name}</option>
                ))}
              </select>
              <button
                onClick={resetCode}
                className={`p-2 rounded-lg transition-colors ${
                  darkMode 
                    ? 'text-gray-400 hover:bg-gray-700 hover:text-gray-300'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                }`}
                title="Reset to starter code"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={runCode}
                disabled={isRunning}
                className={`px-4 py-1.5 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors ${
                  darkMode
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-green-500 text-white hover:bg-green-600'
                } disabled:opacity-50`}
              >
                {isRunning ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Run Code
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Code Editor */}
          <div className={`flex-1 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
            <textarea
              ref={textareaRef}
              value={code[currentProblem] || ''}
              onChange={(e) => handleCodeChange(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              className={`w-full h-full p-4 font-mono text-sm resize-none focus:outline-none ${
                darkMode 
                  ? 'bg-gray-900 text-gray-100' 
                  : 'bg-white text-gray-800 border border-gray-200'
              }`}
              placeholder="Write your code here..."
              style={{ tabSize: 4 }}
            />
          </div>

          {/* Output Panel */}
          <div className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div 
              className={`flex items-center justify-between px-4 py-2 cursor-pointer ${
                darkMode ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'
              }`}
              onClick={() => setShowOutput(!showOutput)}
            >
              <div className="flex items-center gap-2">
                <Terminal className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Output
                </span>
                {currentResults?.summary && (
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    currentResults.summary.passed === currentResults.summary.totalTestCases
                      ? 'bg-green-500/20 text-green-500'
                      : 'bg-red-500/20 text-red-500'
                  }`}>
                    {currentResults.summary.passed}/{currentResults.summary.totalTestCases} passed
                  </span>
                )}
              </div>
              {showOutput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </div>
            
            <AnimatePresence>
              {showOutput && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 200 }}
                  exit={{ height: 0 }}
                  className={`overflow-hidden ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}
                >
                  <div className="h-[200px] overflow-y-auto p-4">
                    {currentResults?.error ? (
                      <div className="text-red-500 font-mono text-sm whitespace-pre-wrap">
                        {currentResults.error}
                      </div>
                    ) : currentResults?.results?.length > 0 ? (
                      <div className="space-y-3">
                        {currentResults.results.map((result, index) => (
                          <div 
                            key={index}
                            className={`p-3 rounded-lg border ${
                              result.passed
                                ? darkMode 
                                  ? 'border-green-500/30 bg-green-500/10'
                                  : 'border-green-200 bg-green-50'
                                : darkMode
                                ? 'border-red-500/30 bg-red-500/10'
                                : 'border-red-200 bg-red-50'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              {result.passed ? (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              ) : (
                                <XCircle className="w-4 h-4 text-red-500" />
                              )}
                              <span className={`text-sm font-medium ${
                                result.passed ? 'text-green-500' : 'text-red-500'
                              }`}>
                                Test Case {result.testCase}
                              </span>
                              <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                {result.executionTime}ms
                              </span>
                            </div>
                            
                            {!result.passed && (
                              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                                <div>
                                  <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Expected:</span>
                                  <pre className={`mt-1 p-2 rounded ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                                    {result.expectedOutput}
                                  </pre>
                                </div>
                                <div>
                                  <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Got:</span>
                                  <pre className={`mt-1 p-2 rounded ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                                    {result.actualOutput || '(no output)'}
                                  </pre>
                                </div>
                              </div>
                            )}
                            
                            {result.error && (
                              <pre className="mt-2 text-xs text-red-500 font-mono">
                                {result.error}
                              </pre>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        Click "Run Code" to test your solution
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Confirm Submit Modal */}
      <AnimatePresence>
        {showConfirmSubmit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowConfirmSubmit(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className={`w-full max-w-md rounded-xl shadow-2xl overflow-hidden ${
                darkMode ? 'bg-gray-800' : 'bg-white'
              }`}
            >
              <div className={`p-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-500/20">
                    <Code2 className="w-6 h-6 text-indigo-500" />
                  </div>
                  <div>
                    <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                      Submit All Solutions?
                    </h3>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      This will submit all {problems.length} problem(s)
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className={`p-4 rounded-lg mb-4 ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  {problems.map((p, index) => (
                    <div key={index} className="flex items-center justify-between py-2">
                      <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
                        Problem {index + 1}: {p.title || 'Untitled'}
                      </span>
                      {code[index] && code[index] !== getDefaultTemplate(language[index]) ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-orange-500" />
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowConfirmSubmit(false)}
                    className={`flex-1 py-2.5 rounded-lg transition-colors ${
                      darkMode 
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Submit All
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CodingTest;
