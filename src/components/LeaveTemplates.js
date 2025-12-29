import React, { useState, useEffect } from 'react';
import { FileText, Plus, Trash2, Edit2, Check, X, Star, Clock } from 'lucide-react';

// Key for localStorage
const STORAGE_KEY = 'leave_templates';

// Default templates
const DEFAULT_TEMPLATES = [
  {
    id: 'default-1',
    name: 'Medical Leave',
    reason: 'I am not feeling well and need to take a day off to recover. I will provide a medical certificate if required.',
    isDefault: true,
    usageCount: 0
  },
  {
    id: 'default-2',
    name: 'Family Emergency',
    reason: 'Due to an urgent family matter, I need to take leave. I will be available via phone if needed.',
    isDefault: true,
    usageCount: 0
  },
  {
    id: 'default-3',
    name: 'Personal Work',
    reason: 'I have some important personal matters to attend to and request leave for the specified dates.',
    isDefault: true,
    usageCount: 0
  },
  {
    id: 'default-4',
    name: 'Exam Preparation',
    reason: 'I need to prepare for upcoming examinations and request study leave for the specified period.',
    isDefault: true,
    usageCount: 0
  }
];

// Hook for managing leave templates
export const useLeaveTemplates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load templates from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setTemplates(parsed);
      } catch (e) {
        console.error('Error parsing templates:', e);
        setTemplates(DEFAULT_TEMPLATES);
      }
    } else {
      setTemplates(DEFAULT_TEMPLATES);
    }
    setLoading(false);
  }, []);

  // Save to localStorage whenever templates change
  useEffect(() => {
    if (!loading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
    }
  }, [templates, loading]);

  // Add a new template
  const addTemplate = (name, reason) => {
    const newTemplate = {
      id: `custom-${Date.now()}`,
      name,
      reason,
      isDefault: false,
      usageCount: 0,
      createdAt: new Date().toISOString()
    };
    setTemplates(prev => [newTemplate, ...prev]);
    return newTemplate;
  };

  // Update a template
  const updateTemplate = (id, updates) => {
    setTemplates(prev => 
      prev.map(t => t.id === id ? { ...t, ...updates } : t)
    );
  };

  // Delete a template
  const deleteTemplate = (id) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  };

  // Increment usage count
  const incrementUsage = (id) => {
    setTemplates(prev =>
      prev.map(t => t.id === id ? { ...t, usageCount: t.usageCount + 1, lastUsed: new Date().toISOString() } : t)
    );
  };

  // Get most used templates
  const getMostUsed = () => {
    return [...templates]
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 5);
  };

  // Reset to defaults
  const resetToDefaults = () => {
    setTemplates(DEFAULT_TEMPLATES);
  };

  return {
    templates,
    loading,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    incrementUsage,
    getMostUsed,
    resetToDefaults
  };
};

// Leave Templates Modal Component
export const LeaveTemplatesModal = ({ 
  isOpen, 
  onClose, 
  onSelectTemplate,
  isDarkMode 
}) => {
  const {
    templates,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    incrementUsage,
    resetToDefaults
  } = useLeaveTemplates();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newName, setNewName] = useState('');
  const [newReason, setNewReason] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // all, custom, default

  if (!isOpen) return null;

  const handleSelectTemplate = (template) => {
    incrementUsage(template.id);
    onSelectTemplate(template.reason);
    onClose();
  };

  const handleSaveNew = () => {
    if (newName.trim() && newReason.trim()) {
      addTemplate(newName.trim(), newReason.trim());
      setNewName('');
      setNewReason('');
      setIsAdding(false);
    }
  };

  const handleSaveEdit = (id) => {
    if (newName.trim() && newReason.trim()) {
      updateTemplate(id, { name: newName.trim(), reason: newReason.trim() });
      setEditingId(null);
      setNewName('');
      setNewReason('');
    }
  };

  const startEdit = (template) => {
    setEditingId(template.id);
    setNewName(template.name);
    setNewReason(template.reason);
  };

  const filteredTemplates = templates.filter(t => {
    if (activeTab === 'custom') return !t.isDefault;
    if (activeTab === 'default') return t.isDefault;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div 
        className={`w-full max-w-2xl max-h-[85vh] rounded-xl shadow-2xl overflow-hidden animate-scaleIn ${
          isDarkMode ? 'bg-gray-800' : 'bg-white'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`px-6 py-4 border-b ${isDarkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-100 bg-gray-50'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Leave Templates
                </h2>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Save time with pre-written reasons
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
            >
              <X className={`w-5 h-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-4">
            {['all', 'custom', 'default'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  activeTab === tab
                    ? 'bg-blue-500 text-white'
                    : isDarkMode
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[50vh]">
          {/* Add New Template Button */}
          {!isAdding && (
            <button
              onClick={() => setIsAdding(true)}
              className={`w-full mb-4 p-4 border-2 border-dashed rounded-xl flex items-center justify-center gap-2 transition ${
                isDarkMode 
                  ? 'border-gray-600 text-gray-400 hover:border-blue-500 hover:text-blue-400' 
                  : 'border-gray-300 text-gray-500 hover:border-blue-500 hover:text-blue-600'
              }`}
            >
              <Plus className="w-5 h-5" />
              <span>Create New Template</span>
            </button>
          )}

          {/* Add New Template Form */}
          {isAdding && (
            <div className={`mb-4 p-4 rounded-xl border ${isDarkMode ? 'border-gray-700 bg-gray-700/50' : 'border-gray-200 bg-gray-50'}`}>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Template name..."
                className={`w-full px-3 py-2 rounded-lg mb-2 ${
                  isDarkMode 
                    ? 'bg-gray-800 text-white border-gray-600' 
                    : 'bg-white text-gray-900 border-gray-300'
                } border focus:ring-2 focus:ring-blue-500 outline-none`}
              />
              <textarea
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="Leave reason text..."
                rows={3}
                className={`w-full px-3 py-2 rounded-lg ${
                  isDarkMode 
                    ? 'bg-gray-800 text-white border-gray-600' 
                    : 'bg-white text-gray-900 border-gray-300'
                } border focus:ring-2 focus:ring-blue-500 outline-none resize-none`}
              />
              <div className="flex justify-end gap-2 mt-3">
                <button
                  onClick={() => { setIsAdding(false); setNewName(''); setNewReason(''); }}
                  className={`px-4 py-2 rounded-lg text-sm ${
                    isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveNew}
                  disabled={!newName.trim() || !newReason.trim()}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save Template
                </button>
              </div>
            </div>
          )}

          {/* Templates List */}
          <div className="space-y-3">
            {filteredTemplates.length === 0 ? (
              <div className={`text-center py-8 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No templates found</p>
              </div>
            ) : (
              filteredTemplates.map((template) => (
                <div
                  key={template.id}
                  className={`p-4 rounded-xl border transition ${
                    isDarkMode 
                      ? 'border-gray-700 bg-gray-700/30 hover:bg-gray-700/50' 
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  {editingId === template.id ? (
                    // Edit Mode
                    <div>
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg mb-2 ${
                          isDarkMode 
                            ? 'bg-gray-800 text-white border-gray-600' 
                            : 'bg-white text-gray-900 border-gray-300'
                        } border focus:ring-2 focus:ring-blue-500 outline-none`}
                      />
                      <textarea
                        value={newReason}
                        onChange={(e) => setNewReason(e.target.value)}
                        rows={3}
                        className={`w-full px-3 py-2 rounded-lg ${
                          isDarkMode 
                            ? 'bg-gray-800 text-white border-gray-600' 
                            : 'bg-white text-gray-900 border-gray-300'
                        } border focus:ring-2 focus:ring-blue-500 outline-none resize-none`}
                      />
                      <div className="flex justify-end gap-2 mt-3">
                        <button
                          onClick={() => { setEditingId(null); setNewName(''); setNewReason(''); }}
                          className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-600' : 'hover:bg-gray-200'}`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleSaveEdit(template.id)}
                          className="p-2 rounded-lg bg-green-500 text-white hover:bg-green-600"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                              {template.name}
                            </h4>
                            {template.isDefault && (
                              <span className="px-2 py-0.5 bg-purple-100 text-purple-600 text-xs rounded-full dark:bg-purple-900/30 dark:text-purple-400">
                                Default
                              </span>
                            )}
                            {template.usageCount > 0 && (
                              <span className={`text-xs flex items-center gap-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                <Clock className="w-3 h-3" />
                                Used {template.usageCount}x
                              </span>
                            )}
                          </div>
                          <p className={`text-sm line-clamp-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {template.reason}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          {!template.isDefault && (
                            <>
                              <button
                                onClick={() => startEdit(template)}
                                className={`p-2 rounded-lg transition ${
                                  isDarkMode ? 'hover:bg-gray-600 text-gray-400' : 'hover:bg-gray-200 text-gray-500'
                                }`}
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => deleteTemplate(template.id)}
                                className={`p-2 rounded-lg transition text-red-500 ${
                                  isDarkMode ? 'hover:bg-red-900/30' : 'hover:bg-red-50'
                                }`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleSelectTemplate(template)}
                        className="mt-3 w-full py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg text-sm font-medium hover:opacity-90 transition"
                      >
                        Use This Template
                      </button>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={`px-6 py-4 border-t ${isDarkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-100 bg-gray-50'}`}>
          <div className="flex items-center justify-between">
            <button
              onClick={resetToDefaults}
              className={`text-sm ${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Reset to Defaults
            </button>
            <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              {templates.length} templates saved
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Quick Template Picker (inline, for the leave form)
export const QuickTemplatePicker = ({ 
  onSelectTemplate, 
  isDarkMode 
}) => {
  const { getMostUsed } = useLeaveTemplates();
  const [isOpen, setIsOpen] = useState(false);
  const mostUsed = getMostUsed();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg transition ${
          isDarkMode 
            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        <Star className="w-4 h-4" />
        Quick Templates
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)} 
          />
          <div className={`absolute left-0 top-full mt-2 w-72 rounded-lg shadow-xl border z-50 ${
            isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <div className={`p-3 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
              <p className={`text-xs font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                FREQUENTLY USED
              </p>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {mostUsed.length === 0 ? (
                <div className={`p-4 text-center text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  No templates used yet
                </div>
              ) : (
                mostUsed.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => {
                      onSelectTemplate(template.reason);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm transition ${
                      isDarkMode 
                        ? 'text-gray-300 hover:bg-gray-700' 
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-medium">{template.name}</div>
                    <div className={`text-xs truncate ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                      {template.reason.substring(0, 50)}...
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LeaveTemplatesModal;
