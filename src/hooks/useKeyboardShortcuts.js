import { useEffect, useCallback } from 'react';

// Hook for keyboard shortcuts
export const useKeyboardShortcuts = (shortcuts) => {
  const handleKeyDown = useCallback((event) => {
    // Don't trigger if user is typing in an input
    if (
      event.target.tagName === 'INPUT' ||
      event.target.tagName === 'TEXTAREA' ||
      event.target.isContentEditable
    ) {
      // Only allow Escape in inputs
      if (event.key !== 'Escape') return;
    }

    const key = event.key.toLowerCase();
    const ctrl = event.ctrlKey || event.metaKey;
    const shift = event.shiftKey;
    const alt = event.altKey;

    shortcuts.forEach((shortcut) => {
      const matchesKey = shortcut.key.toLowerCase() === key;
      const matchesCtrl = shortcut.ctrl ? ctrl : !ctrl;
      const matchesShift = shortcut.shift ? shift : !shift;
      const matchesAlt = shortcut.alt ? alt : !alt;

      if (matchesKey && matchesCtrl && matchesShift && matchesAlt) {
        event.preventDefault();
        shortcut.action();
      }
    });
  }, [shortcuts]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
};

// Common shortcuts configuration for Student Dashboard
export const getStudentShortcuts = ({
  onNewLeave,
  onCloseModal,
  onToggleDarkMode,
  onShowHelp,
  onNavigateTab,
  onSearch
}) => [
  {
    key: 'n',
    description: 'New leave request',
    action: onNewLeave
  },
  {
    key: 'Escape',
    description: 'Close modal/form',
    action: onCloseModal
  },
  {
    key: 'd',
    description: 'Toggle dark mode',
    action: onToggleDarkMode
  },
  {
    key: '?',
    shift: true,
    description: 'Show shortcuts help',
    action: onShowHelp
  },
  {
    key: '1',
    description: 'Go to Overview',
    action: () => onNavigateTab(1)
  },
  {
    key: '2',
    description: 'Go to Calendar',
    action: () => onNavigateTab(2)
  },
  {
    key: '3',
    description: 'Go to History',
    action: () => onNavigateTab(3)
  },
  {
    key: '4',
    description: 'Go to Insights',
    action: () => onNavigateTab(4)
  },
  {
    key: '5',
    description: 'Go to Profile',
    action: () => onNavigateTab(5)
  },
  {
    key: '/',
    description: 'Focus search',
    action: onSearch
  }
];

// Common shortcuts configuration for Teacher Dashboard
export const getTeacherShortcuts = ({
  onCloseModal,
  onToggleDarkMode,
  onShowHelp,
  onNavigateTab,
  onSearch,
  onApproveSelected
}) => [
  {
    key: 'Escape',
    description: 'Close modal',
    action: onCloseModal
  },
  {
    key: 'd',
    description: 'Toggle dark mode',
    action: onToggleDarkMode
  },
  {
    key: '?',
    shift: true,
    description: 'Show shortcuts help',
    action: onShowHelp
  },
  {
    key: '1',
    description: 'Go to Overview',
    action: () => onNavigateTab(1)
  },
  {
    key: '2',
    description: 'Go to Calendar',
    action: () => onNavigateTab(2)
  },
  {
    key: '3',
    description: 'Go to Students',
    action: () => onNavigateTab(3)
  },
  {
    key: '4',
    description: 'Go to Analytics',
    action: () => onNavigateTab(4)
  },
  {
    key: '5',
    description: 'Go to Audit Log',
    action: () => onNavigateTab(5)
  },
  {
    key: '/',
    description: 'Focus search',
    action: onSearch
  },
  {
    key: 'a',
    description: 'Review first pending leave',
    action: onApproveSelected
  }
];

// Keyboard shortcuts help modal component
export const KeyboardShortcutsModal = ({ isOpen, onClose, isDarkMode, role = 'student' }) => {
  if (!isOpen) return null;

  const studentShortcuts = [
    { key: 'N', description: 'New leave request' },
    { key: 'Esc', description: 'Close modal/form' },
    { key: 'D', description: 'Toggle dark mode' },
    { key: 'Shift + ?', description: 'Show shortcuts help' },
    { key: '1-5', description: 'Navigate tabs' },
    { key: '/', description: 'Focus search' }
  ];

  const teacherShortcuts = [
    { key: 'Esc', description: 'Close modal' },
    { key: 'D', description: 'Toggle dark mode' },
    { key: 'Shift + ?', description: 'Show shortcuts help' },
    { key: '1-5', description: 'Navigate tabs' },
    { key: '/', description: 'Focus search' },
    { key: 'A', description: 'Review first pending leave' }
  ];

  const shortcuts = role === 'teacher' ? teacherShortcuts : studentShortcuts;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div 
        className={`w-full max-w-md rounded-xl shadow-2xl p-6 animate-scaleIn ${
          isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Keyboard Shortcuts</h2>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition ${
              isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
            }`}
          >
            ✕
          </button>
        </div>

        <div className="space-y-2">
          {shortcuts.map((shortcut, index) => (
            <div 
              key={index}
              className={`flex items-center justify-between p-2 rounded-lg ${
                isDarkMode ? 'bg-gray-700' : 'bg-gray-50'
              }`}
            >
              <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                {shortcut.description}
              </span>
              <kbd className={`px-2 py-1 rounded text-sm font-mono ${
                isDarkMode ? 'bg-gray-600 text-gray-200' : 'bg-gray-200 text-gray-700'
              }`}>
                {shortcut.ctrl && 'Ctrl + '}
                {shortcut.shift && 'Shift + '}
                {shortcut.alt && 'Alt + '}
                {shortcut.key.toUpperCase()}
              </kbd>
            </div>
          ))}
        </div>

        <p className={`mt-4 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Press <kbd className={`px-1 py-0.5 rounded text-xs font-mono ${
            isDarkMode ? 'bg-gray-600' : 'bg-gray-200'
          }`}>?</kbd> anytime to show this help
        </p>
      </div>
    </div>
  );
};

export default useKeyboardShortcuts;
