import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  X,
  Eye,
  EyeOff,
  Maximize,
  Copy,
  MousePointer2,
  Keyboard,
  Shield,
  AlertCircle
} from 'lucide-react';

const ProctoringWarning = ({
  warning,
  onDismiss,
  darkMode = false,
  tabSwitchesRemaining = 3,
  autoHide = 5000
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (autoHide && warning) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onDismiss?.(), 300);
      }, autoHide);
      return () => clearTimeout(timer);
    }
  }, [warning, autoHide, onDismiss]);

  useEffect(() => {
    if (warning) {
      setIsVisible(true);
    }
  }, [warning]);

  if (!warning) return null;

  const getIcon = () => {
    switch (warning.type) {
      case 'tabSwitches':
        return <EyeOff className="w-5 h-5" />;
      case 'copyPasteEvents':
        return <Copy className="w-5 h-5" />;
      case 'rightClickEvents':
        return <MousePointer2 className="w-5 h-5" />;
      case 'fullScreenExits':
        return <Maximize className="w-5 h-5" />;
      case 'keyboardShortcuts':
        return <Keyboard className="w-5 h-5" />;
      default:
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getSeverity = () => {
    if (warning.type === 'tabSwitches' && tabSwitchesRemaining <= 1) {
      return 'critical';
    }
    if (warning.type === 'tabSwitches') {
      return 'high';
    }
    return 'medium';
  };

  const severity = getSeverity();
  const colors = {
    critical: {
      bg: 'bg-red-500',
      border: 'border-red-600',
      text: 'text-white',
      icon: 'text-white'
    },
    high: {
      bg: darkMode ? 'bg-orange-600' : 'bg-orange-500',
      border: 'border-orange-600',
      text: 'text-white',
      icon: 'text-white'
    },
    medium: {
      bg: darkMode ? 'bg-yellow-600' : 'bg-yellow-500',
      border: 'border-yellow-600',
      text: 'text-white',
      icon: 'text-white'
    }
  };

  const color = colors[severity];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -100, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-[100] ${color.bg} ${color.border} border rounded-xl shadow-2xl overflow-hidden max-w-lg w-full mx-4`}
        >
          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg bg-white/20 ${color.icon}`}>
                {getIcon()}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className={`font-semibold ${color.text}`}>
                    {severity === 'critical' ? '⚠️ Final Warning!' : 'Warning'}
                  </h4>
                  <button
                    onClick={() => {
                      setIsVisible(false);
                      setTimeout(() => onDismiss?.(), 300);
                    }}
                    className={`p-1 rounded hover:bg-white/20 ${color.text}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className={`text-sm mt-1 ${color.text} opacity-90`}>
                  {warning.message}
                </p>
                {warning.type === 'tabSwitches' && (
                  <p className={`text-xs mt-2 ${color.text} opacity-75`}>
                    {tabSwitchesRemaining > 0 ? (
                      <>
                        <AlertCircle className="w-3 h-3 inline mr-1" />
                        {tabSwitchesRemaining} warning(s) remaining before test submission
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3 inline mr-1" />
                        Your test will be automatically submitted!
                      </>
                    )}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          {/* Progress bar for auto-hide */}
          {autoHide && (
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: autoHide / 1000, ease: 'linear' }}
              className="h-1 bg-white/30"
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Proctoring Status Bar Component
export const ProctoringStatusBar = ({
  summary,
  darkMode = false,
  showDetails = false,
  onToggleDetails
}) => {
  if (!summary) return null;

  const getRiskLevel = () => {
    if (summary.riskScore >= 80) return 'critical';
    if (summary.riskScore >= 50) return 'high';
    if (summary.riskScore >= 20) return 'medium';
    return 'low';
  };

  const riskLevel = getRiskLevel();
  const riskColors = {
    critical: 'text-red-500 bg-red-500/10',
    high: 'text-orange-500 bg-orange-500/10',
    medium: 'text-yellow-500 bg-yellow-500/10',
    low: 'text-green-500 bg-green-500/10'
  };

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'} overflow-hidden`}>
      <div 
        className="p-3 cursor-pointer hover:bg-opacity-80"
        onClick={onToggleDetails}
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${riskColors[riskLevel]}`}>
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                Proctoring Active
              </span>
              <span className={`px-2 py-0.5 text-xs font-medium rounded ${riskColors[riskLevel]}`}>
                {summary.total} event(s)
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <div className={`w-24 h-1.5 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                <div 
                  className={`h-full rounded-full transition-all ${
                    riskLevel === 'critical' ? 'bg-red-500' :
                    riskLevel === 'high' ? 'bg-orange-500' :
                    riskLevel === 'medium' ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}
                  style={{ width: `${summary.riskScore}%` }}
                />
              </div>
              <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Risk: {summary.riskScore}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}
          >
            <div className="p-3 space-y-2">
              <DetailRow 
                icon={<EyeOff className="w-4 h-4" />}
                label="Tab Switches"
                value={summary.tabSwitches}
                darkMode={darkMode}
                highlight={summary.tabSwitches > 0}
              />
              <DetailRow 
                icon={<Copy className="w-4 h-4" />}
                label="Copy/Paste"
                value={summary.copyPasteEvents}
                darkMode={darkMode}
                highlight={summary.copyPasteEvents > 0}
              />
              <DetailRow 
                icon={<MousePointer2 className="w-4 h-4" />}
                label="Right Clicks"
                value={summary.rightClickEvents}
                darkMode={darkMode}
              />
              <DetailRow 
                icon={<Keyboard className="w-4 h-4" />}
                label="Shortcuts"
                value={summary.keyboardShortcuts}
                darkMode={darkMode}
              />
              <DetailRow 
                icon={<Maximize className="w-4 h-4" />}
                label="Fullscreen Exits"
                value={summary.fullScreenExits}
                darkMode={darkMode}
                highlight={summary.fullScreenExits > 0}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const DetailRow = ({ icon, label, value, darkMode, highlight = false }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
      <span className={highlight ? 'text-orange-500' : darkMode ? 'text-gray-400' : 'text-gray-500'}>
        {icon}
      </span>
      <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
        {label}
      </span>
    </div>
    <span className={`text-sm font-medium ${
      highlight 
        ? 'text-orange-500' 
        : value > 0 
        ? darkMode ? 'text-white' : 'text-gray-800'
        : darkMode ? 'text-gray-500' : 'text-gray-400'
    }`}>
      {value}
    </span>
  </div>
);

// Full Screen Overlay for when student leaves test
export const FocusOverlay = ({
  visible,
  darkMode = false,
  onReturnToTest,
  message = "Please return to the test window"
}) => {
  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center"
    >
      <div className="text-center p-8">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-24 h-24 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center"
        >
          <Eye className="w-12 h-12 text-red-500" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white mb-2">
          Test Window Lost Focus
        </h2>
        <p className="text-gray-400 mb-6 max-w-md">
          {message}
        </p>
        <button
          onClick={onReturnToTest}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          Return to Test
        </button>
      </div>
    </motion.div>
  );
};

export default ProctoringWarning;
