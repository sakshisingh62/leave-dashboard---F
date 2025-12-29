import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import {
  Clock,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Flag,
  AlertTriangle,
  Eye,
  Send,
  HelpCircle,
  BookOpen
} from 'lucide-react';

const MCQTest = ({
  questions = [],
  timeLimit = 30, // minutes
  onSubmit,
  onTimeout,
  onAnswer,
  attemptId,
  proctoring = {}
}) => {
  const { darkMode } = useTheme();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState(new Set());
  const [timeLeft, setTimeLeft] = useState(timeLimit * 60); // seconds
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Get time status color
  const getTimeColor = () => {
    if (timeLeft <= 60) return 'text-red-500';
    if (timeLeft <= 300) return 'text-orange-500';
    return darkMode ? 'text-green-400' : 'text-green-600';
  };

  // Handle answer selection
  const handleAnswer = useCallback((questionId, optionIndex) => {
    setAnswers(prev => {
      const updated = { ...prev, [questionId]: optionIndex };
      onAnswer?.(questionId, optionIndex);
      return updated;
    });
  }, [onAnswer]);

  // Toggle flag
  const toggleFlag = (questionIndex) => {
    setFlagged(prev => {
      const updated = new Set(prev);
      if (updated.has(questionIndex)) {
        updated.delete(questionIndex);
      } else {
        updated.add(questionIndex);
      }
      return updated;
    });
  };

  // Navigate questions
  const goToQuestion = (index) => {
    if (index >= 0 && index < questions.length) {
      setCurrentQuestion(index);
    }
  };

  // Get question status
  const getQuestionStatus = (index) => {
    const questionId = questions[index]?._id || index;
    const isAnswered = answers[questionId] !== undefined;
    const isFlagged = flagged.has(index);
    const isCurrent = index === currentQuestion;

    if (isCurrent) return 'current';
    if (isFlagged && isAnswered) return 'flagged-answered';
    if (isFlagged) return 'flagged';
    if (isAnswered) return 'answered';
    return 'unanswered';
  };

  // Submit test
  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit?.(answers);
    } finally {
      setIsSubmitting(false);
      setShowConfirmSubmit(false);
    }
  };

  const question = questions[currentQuestion];
  const questionId = question?._id || currentQuestion;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`sticky top-0 z-10 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b shadow-sm`}>
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                <BookOpen className="w-5 h-5 text-indigo-500" />
                <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  MCQ Test
                </span>
              </div>
              <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Question {currentQuestion + 1} of {questions.length}
              </span>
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

            {/* Progress */}
            <div className="flex items-center gap-4">
              <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                <span className="text-green-500 font-semibold">{answeredCount}</span>
                /{questions.length} answered
              </div>
              <button
                onClick={() => setShowConfirmSubmit(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
        {/* Question Panel */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className={`rounded-xl shadow-lg overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
            >
              {/* Question Header */}
              <div className={`px-6 py-4 border-b ${darkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-100 bg-gray-50'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                      Question {currentQuestion + 1}
                    </span>
                    {question?.difficulty && (
                      <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                        question.difficulty === 'hard' 
                          ? 'bg-red-500/20 text-red-500'
                          : question.difficulty === 'medium'
                          ? 'bg-yellow-500/20 text-yellow-500'
                          : 'bg-green-500/20 text-green-500'
                      }`}>
                        {question.difficulty}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => toggleFlag(currentQuestion)}
                    className={`p-2 rounded-lg transition-colors ${
                      flagged.has(currentQuestion)
                        ? 'bg-orange-500/20 text-orange-500'
                        : darkMode 
                        ? 'hover:bg-gray-700 text-gray-400' 
                        : 'hover:bg-gray-100 text-gray-500'
                    }`}
                    title="Flag for review"
                  >
                    <Flag className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Question Content */}
              <div className="p-6">
                <p className={`text-lg leading-relaxed mb-6 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                  {question?.question || question?.text}
                </p>

                {/* Code Block if present */}
                {question?.codeSnippet && (
                  <pre className={`p-4 rounded-lg mb-6 overflow-x-auto text-sm font-mono ${
                    darkMode ? 'bg-gray-900 text-gray-300' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {question.codeSnippet}
                  </pre>
                )}

                {/* Options */}
                <div className="space-y-3">
                  {question?.options?.map((option, index) => {
                    const isSelected = answers[questionId] === index;
                    return (
                      <motion.button
                        key={index}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => handleAnswer(questionId, index)}
                        className={`w-full p-4 rounded-lg border-2 text-left transition-all flex items-center gap-3 ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-500/10'
                            : darkMode
                            ? 'border-gray-600 hover:border-gray-500 hover:bg-gray-700/50'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                          isSelected
                            ? 'bg-indigo-500 text-white'
                            : darkMode
                            ? 'bg-gray-700 text-gray-300'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className={`flex-1 ${
                          isSelected 
                            ? 'text-indigo-500' 
                            : darkMode ? 'text-gray-200' : 'text-gray-700'
                        }`}>
                          {typeof option === 'object' ? option.text : option}
                        </span>
                        {isSelected && (
                          <CheckCircle className="w-5 h-5 text-indigo-500" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Navigation */}
              <div className={`px-6 py-4 border-t ${darkMode ? 'border-gray-700' : 'border-gray-100'} flex justify-between`}>
                <button
                  onClick={() => goToQuestion(currentQuestion - 1)}
                  disabled={currentQuestion === 0}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                    currentQuestion === 0
                      ? 'opacity-50 cursor-not-allowed'
                      : darkMode
                      ? 'hover:bg-gray-700 text-gray-300'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                >
                  <ChevronLeft className="w-5 h-5" />
                  Previous
                </button>
                <button
                  onClick={() => goToQuestion(currentQuestion + 1)}
                  disabled={currentQuestion === questions.length - 1}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                    currentQuestion === questions.length - 1
                      ? 'opacity-50 cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  Next
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Question Navigator */}
        <div className={`w-72 shrink-0`}>
          <div className={`rounded-xl shadow-lg overflow-hidden sticky top-24 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className={`px-4 py-3 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
              <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                Question Navigator
              </h3>
            </div>
            
            <div className="p-4">
              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-green-500/20 border-2 border-green-500"></span>
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-300'} border-2`}></span>
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Not Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-orange-500/20 border-2 border-orange-500"></span>
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Flagged</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-indigo-500/20 border-2 border-indigo-500"></span>
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Current</span>
                </div>
              </div>

              {/* Question Grid */}
              <div className="grid grid-cols-5 gap-2">
                {questions.map((_, index) => {
                  const status = getQuestionStatus(index);
                  let classes = 'w-full aspect-square rounded-lg font-semibold text-sm transition-all ';
                  
                  switch (status) {
                    case 'current':
                      classes += 'bg-indigo-500/20 border-2 border-indigo-500 text-indigo-500';
                      break;
                    case 'answered':
                      classes += 'bg-green-500/20 border-2 border-green-500 text-green-500';
                      break;
                    case 'flagged':
                      classes += 'bg-orange-500/20 border-2 border-orange-500 text-orange-500';
                      break;
                    case 'flagged-answered':
                      classes += 'bg-orange-500/20 border-2 border-orange-500 text-orange-500';
                      break;
                    default:
                      classes += darkMode 
                        ? 'bg-gray-700 border-2 border-gray-600 text-gray-400 hover:border-gray-500'
                        : 'bg-gray-100 border-2 border-gray-200 text-gray-600 hover:border-gray-300';
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => goToQuestion(index)}
                      className={classes}
                    >
                      {index + 1}
                      {flagged.has(index) && (
                        <Flag className="w-2.5 h-2.5 absolute top-0.5 right-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Summary */}
              <div className={`mt-4 p-3 rounded-lg ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className={darkMode ? 'text-gray-400' : 'text-gray-500'}>
                    Answered: <span className="text-green-500 font-semibold">{answeredCount}</span>
                  </div>
                  <div className={darkMode ? 'text-gray-400' : 'text-gray-500'}>
                    Remaining: <span className="text-red-500 font-semibold">{questions.length - answeredCount}</span>
                  </div>
                  <div className={darkMode ? 'text-gray-400' : 'text-gray-500'}>
                    Flagged: <span className="text-orange-500 font-semibold">{flagged.size}</span>
                  </div>
                  <div className={darkMode ? 'text-gray-400' : 'text-gray-500'}>
                    Total: <span className="font-semibold">{questions.length}</span>
                  </div>
                </div>
              </div>
            </div>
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
                  <div className={`p-2 rounded-lg ${
                    answeredCount < questions.length 
                      ? 'bg-orange-500/20' 
                      : 'bg-green-500/20'
                  }`}>
                    {answeredCount < questions.length ? (
                      <AlertTriangle className="w-6 h-6 text-orange-500" />
                    ) : (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    )}
                  </div>
                  <div>
                    <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                      Submit Test?
                    </h3>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      This action cannot be undone
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className={`p-4 rounded-lg mb-4 ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Answered:</span>
                      <span className={`ml-2 font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                        {answeredCount} / {questions.length}
                      </span>
                    </div>
                    <div>
                      <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Flagged:</span>
                      <span className={`ml-2 font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                        {flagged.size}
                      </span>
                    </div>
                  </div>
                </div>

                {answeredCount < questions.length && (
                  <div className={`flex items-start gap-2 p-3 rounded-lg bg-orange-500/10 border border-orange-500/20 mb-4`}>
                    <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-orange-500">
                      You have {questions.length - answeredCount} unanswered question(s). 
                      Are you sure you want to submit?
                    </p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowConfirmSubmit(false)}
                    className={`flex-1 py-2.5 rounded-lg transition-colors ${
                      darkMode 
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Review Answers
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Submit Test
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

export default MCQTest;
