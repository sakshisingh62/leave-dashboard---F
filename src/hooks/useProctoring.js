import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * useProctoring Hook
 * Monitors for suspicious activities during test-taking
 * - Tab switches / visibility changes
 * - Copy/paste attempts
 * - Right-click context menu
 * - Keyboard shortcuts (Ctrl+C, Ctrl+V, etc.)
 * - Window focus/blur
 * - Full-screen exit
 */
const useProctoring = ({
  enabled = true,
  tabSwitchLimit = 3,
  copyPasteAllowed = false,
  fullScreenRequired = false,
  onViolation = () => {},
  onWarning = () => {},
  onLimitExceeded = () => {},
  attemptId = null,
  apiUrl = 'http://localhost:5000/api'
}) => {
  const [violations, setViolations] = useState({
    tabSwitches: [],
    copyPasteEvents: [],
    rightClickEvents: [],
    fullScreenExits: [],
    keyboardShortcuts: []
  });
  const [warningCount, setWarningCount] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isBlurred, setIsBlurred] = useState(false);
  const lastReportTime = useRef(Date.now());

  // Report violation to backend
  const reportViolation = useCallback(async (type, data) => {
    if (!attemptId) return;

    try {
      await fetch(`${apiUrl}/tests/attempt/${attemptId}/proctor`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          eventType: type,
          eventData: data
        })
      });
    } catch (error) {
      console.error('Failed to report proctoring event:', error);
    }
  }, [attemptId, apiUrl]);

  // Add violation
  const addViolation = useCallback((type, details = {}) => {
    const timestamp = new Date().toISOString();
    const violation = { timestamp, ...details };

    setViolations(prev => {
      const updated = {
        ...prev,
        [type]: [...prev[type], violation]
      };

      // Check if limit exceeded for tab switches
      if (type === 'tabSwitches' && updated.tabSwitches.length >= tabSwitchLimit) {
        onLimitExceeded({
          type: 'tabSwitch',
          count: updated.tabSwitches.length,
          limit: tabSwitchLimit
        });
      }

      return updated;
    });

    setWarningCount(prev => prev + 1);
    
    // Trigger callbacks
    onViolation({ type, ...violation });
    onWarning({
      type,
      message: getWarningMessage(type),
      count: warningCount + 1
    });

    // Report to backend
    reportViolation(type, violation);

    return violation;
  }, [tabSwitchLimit, onLimitExceeded, onViolation, onWarning, warningCount, reportViolation]);

  // Get warning message
  const getWarningMessage = (type) => {
    const messages = {
      tabSwitches: 'Switching tabs or windows is not allowed during the test.',
      copyPasteEvents: 'Copy/Paste is disabled during the test.',
      rightClickEvents: 'Right-click is disabled during the test.',
      fullScreenExits: 'Please remain in full-screen mode during the test.',
      keyboardShortcuts: 'Certain keyboard shortcuts are disabled during the test.'
    };
    return messages[type] || 'Suspicious activity detected.';
  };

  // Handle visibility change (tab switch)
  useEffect(() => {
    if (!enabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        addViolation('tabSwitches', {
          action: 'tab_hidden',
          duration: 0
        });
        setIsBlurred(true);
      } else {
        setIsBlurred(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [enabled, addViolation]);

  // Handle window blur/focus
  useEffect(() => {
    if (!enabled) return;

    const handleBlur = () => {
      addViolation('tabSwitches', {
        action: 'window_blur'
      });
      setIsBlurred(true);
    };

    const handleFocus = () => {
      setIsBlurred(false);
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [enabled, addViolation]);

  // Handle copy/paste prevention
  useEffect(() => {
    if (!enabled || copyPasteAllowed) return;

    const handleCopy = (e) => {
      e.preventDefault();
      addViolation('copyPasteEvents', {
        action: 'copy',
        selection: window.getSelection()?.toString()?.substring(0, 50) || ''
      });
    };

    const handlePaste = (e) => {
      e.preventDefault();
      addViolation('copyPasteEvents', {
        action: 'paste'
      });
    };

    const handleCut = (e) => {
      e.preventDefault();
      addViolation('copyPasteEvents', {
        action: 'cut'
      });
    };

    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('cut', handleCut);

    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('cut', handleCut);
    };
  }, [enabled, copyPasteAllowed, addViolation]);

  // Handle right-click prevention
  useEffect(() => {
    if (!enabled) return;

    const handleContextMenu = (e) => {
      e.preventDefault();
      addViolation('rightClickEvents', {
        x: e.clientX,
        y: e.clientY
      });
    };

    document.addEventListener('contextmenu', handleContextMenu);
    return () => document.removeEventListener('contextmenu', handleContextMenu);
  }, [enabled, addViolation]);

  // Handle keyboard shortcuts
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e) => {
      // Detect suspicious keyboard shortcuts
      const suspiciousShortcuts = [
        { ctrl: true, key: 'c', name: 'Copy' },
        { ctrl: true, key: 'v', name: 'Paste' },
        { ctrl: true, key: 'x', name: 'Cut' },
        { ctrl: true, key: 'a', name: 'Select All' },
        { ctrl: true, shift: true, key: 'i', name: 'Dev Tools' },
        { ctrl: true, shift: true, key: 'j', name: 'Dev Tools' },
        { ctrl: true, key: 'u', name: 'View Source' },
        { key: 'F12', name: 'Dev Tools' },
        { key: 'PrintScreen', name: 'Screenshot' },
        { alt: true, key: 'Tab', name: 'Switch Window' },
        { meta: true, key: 'Tab', name: 'Switch Window' }
      ];

      for (const shortcut of suspiciousShortcuts) {
        const matches = 
          (!shortcut.ctrl || e.ctrlKey || e.metaKey) &&
          (!shortcut.shift || e.shiftKey) &&
          (!shortcut.alt || e.altKey) &&
          (!shortcut.meta || e.metaKey) &&
          e.key.toLowerCase() === shortcut.key.toLowerCase();

        if (matches) {
          // Only block non-allowed shortcuts
          if (!copyPasteAllowed || !['Copy', 'Paste', 'Cut'].includes(shortcut.name)) {
            e.preventDefault();
            addViolation('keyboardShortcuts', {
              shortcut: shortcut.name,
              keys: `${e.ctrlKey ? 'Ctrl+' : ''}${e.shiftKey ? 'Shift+' : ''}${e.altKey ? 'Alt+' : ''}${e.key}`
            });
          }
          break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [enabled, copyPasteAllowed, addViolation]);

  // Handle fullscreen
  useEffect(() => {
    if (!enabled || !fullScreenRequired) return;

    const handleFullScreenChange = () => {
      const isFS = !!document.fullscreenElement;
      setIsFullScreen(isFS);

      if (!isFS) {
        addViolation('fullScreenExits', {
          action: 'exited_fullscreen'
        });
      }
    };

    document.addEventListener('fullscreenchange', handleFullScreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullScreenChange);
  }, [enabled, fullScreenRequired, addViolation]);

  // Enter fullscreen
  const enterFullScreen = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen();
      setIsFullScreen(true);
    } catch (error) {
      console.error('Failed to enter fullscreen:', error);
    }
  }, []);

  // Exit fullscreen
  const exitFullScreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      setIsFullScreen(false);
    } catch (error) {
      console.error('Failed to exit fullscreen:', error);
    }
  }, []);

  // Get risk score based on violations
  const getRiskScore = useCallback(() => {
    const weights = {
      tabSwitches: 20,
      copyPasteEvents: 15,
      rightClickEvents: 5,
      fullScreenExits: 25,
      keyboardShortcuts: 10
    };

    let score = 0;
    Object.entries(violations).forEach(([type, events]) => {
      score += events.length * (weights[type] || 5);
    });

    return Math.min(100, score);
  }, [violations]);

  // Get violation summary
  const getSummary = useCallback(() => {
    const total = Object.values(violations).reduce((sum, arr) => sum + arr.length, 0);
    return {
      total,
      tabSwitches: violations.tabSwitches.length,
      copyPasteEvents: violations.copyPasteEvents.length,
      rightClickEvents: violations.rightClickEvents.length,
      fullScreenExits: violations.fullScreenExits.length,
      keyboardShortcuts: violations.keyboardShortcuts.length,
      riskScore: getRiskScore(),
      tabSwitchLimitReached: violations.tabSwitches.length >= tabSwitchLimit
    };
  }, [violations, getRiskScore, tabSwitchLimit]);

  // Reset violations
  const reset = useCallback(() => {
    setViolations({
      tabSwitches: [],
      copyPasteEvents: [],
      rightClickEvents: [],
      fullScreenExits: [],
      keyboardShortcuts: []
    });
    setWarningCount(0);
  }, []);

  return {
    violations,
    warningCount,
    isFullScreen,
    isBlurred,
    addViolation,
    enterFullScreen,
    exitFullScreen,
    getRiskScore,
    getSummary,
    reset,
    tabSwitchesRemaining: Math.max(0, tabSwitchLimit - violations.tabSwitches.length)
  };
};

export default useProctoring;
