import React, { useState, useMemo } from 'react';
import { Search, Filter, X, Calendar, ChevronDown, Check } from 'lucide-react';

// Advanced Search & Filter Component
export const AdvancedFilters = ({
  data,
  onFilteredDataChange,
  searchFields = ['reason', 'status'],
  isDarkMode,
  showDateFilter = true,
  showStatusFilter = true,
  additionalFilters = []
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    dateRange: 'all', // all, today, week, month, custom
    startDate: '',
    endDate: '',
    ...additionalFilters.reduce((acc, f) => ({ ...acc, [f.key]: 'all' }), {})
  });

  const statusOptions = [
    { value: 'all', label: 'All Status', color: 'gray' },
    { value: 'pending', label: 'Pending', color: 'yellow' },
    { value: 'approved', label: 'Approved', color: 'green' },
    { value: 'rejected', label: 'Rejected', color: 'red' }
  ];

  const dateRangeOptions = [
    { value: 'all', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'custom', label: 'Custom Range' }
  ];

  // Calculate date range bounds
  const getDateBounds = (range) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (range) {
      case 'today':
        return { start: today, end: new Date(today.getTime() + 86400000) };
      case 'week':
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        return { start: weekStart, end: new Date(weekStart.getTime() + 7 * 86400000) };
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return { start: monthStart, end: monthEnd };
      case 'custom':
        return {
          start: filters.startDate ? new Date(filters.startDate) : null,
          end: filters.endDate ? new Date(filters.endDate) : null
        };
      default:
        return { start: null, end: null };
    }
  };

  // Filter and search data
  const filteredData = useMemo(() => {
    let result = [...data];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(item =>
        searchFields.some(field => {
          const value = field.split('.').reduce((obj, key) => obj?.[key], item);
          return String(value).toLowerCase().includes(query);
        })
      );
    }

    // Status filter
    if (showStatusFilter && filters.status !== 'all') {
      result = result.filter(item => item.status === filters.status);
    }

    // Date range filter
    if (showDateFilter && filters.dateRange !== 'all') {
      const { start, end } = getDateBounds(filters.dateRange);
      if (start && end) {
        result = result.filter(item => {
          const itemDate = new Date(item.createdAt || item.startDate);
          return itemDate >= start && itemDate <= end;
        });
      }
    }

    // Additional filters
    additionalFilters.forEach(filter => {
      if (filters[filter.key] !== 'all') {
        result = result.filter(item => item[filter.key] === filters[filter.key]);
      }
    });

    return result;
  }, [data, searchQuery, filters, searchFields, showDateFilter, showStatusFilter, additionalFilters]);

  // Notify parent of filtered data changes
  React.useEffect(() => {
    onFilteredDataChange?.(filteredData);
  }, [filteredData, onFilteredDataChange]);

  const activeFilterCount = Object.entries(filters).filter(([key, value]) => 
    value !== 'all' && value !== '' && key !== 'startDate' && key !== 'endDate'
  ).length;

  const clearFilters = () => {
    setFilters({
      status: 'all',
      dateRange: 'all',
      startDate: '',
      endDate: '',
      ...additionalFilters.reduce((acc, f) => ({ ...acc, [f.key]: 'all' }), {})
    });
    setSearchQuery('');
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
            isDarkMode ? 'text-gray-500' : 'text-gray-400'
          }`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leaves..."
            className={`w-full pl-10 pr-4 py-2.5 rounded-lg border transition ${
              isDarkMode 
                ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-blue-500' 
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500'
            } focus:ring-2 focus:ring-blue-500/20 outline-none`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full ${
                isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Toggle Button */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition ${
            showFilters || activeFilterCount > 0
              ? 'bg-blue-500 border-blue-500 text-white'
              : isDarkMode 
                ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700' 
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Filter className="w-5 h-5" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              showFilters ? 'bg-white/20' : 'bg-blue-500 text-white'
            }`}>
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className={`p-4 rounded-xl border ${
          isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="flex flex-wrap gap-4">
            {/* Status Filter */}
            {showStatusFilter && (
              <div className="flex-1 min-w-[200px]">
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Status
                </label>
                <div className="flex flex-wrap gap-2">
                  {statusOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setFilters({ ...filters, status: option.value })}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                        filters.status === option.value
                          ? option.value === 'pending' ? 'bg-yellow-500 text-white' :
                            option.value === 'approved' ? 'bg-green-500 text-white' :
                            option.value === 'rejected' ? 'bg-red-500 text-white' :
                            'bg-blue-500 text-white'
                          : isDarkMode 
                            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                            : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Date Range Filter */}
            {showDateFilter && (
              <div className="flex-1 min-w-[200px]">
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Date Range
                </label>
                <select
                  value={filters.dateRange}
                  onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
                  className={`w-full px-3 py-2 rounded-lg border transition ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-blue-500/20 outline-none`}
                >
                  {dateRangeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Custom Date Range */}
            {showDateFilter && filters.dateRange === 'custom' && (
              <div className="flex-1 min-w-[300px]">
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Custom Range
                </label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                    className={`flex-1 px-3 py-2 rounded-lg border ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300'
                    }`}
                  />
                  <span className={`flex items-center ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    to
                  </span>
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                    className={`flex-1 px-3 py-2 rounded-lg border ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Additional Filters */}
            {additionalFilters.map((filter) => (
              <div key={filter.key} className="flex-1 min-w-[200px]">
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  {filter.label}
                </label>
                <select
                  value={filters[filter.key]}
                  onChange={(e) => setFilters({ ...filters, [filter.key]: e.target.value })}
                  className={`w-full px-3 py-2 rounded-lg border transition ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-blue-500/20 outline-none`}
                >
                  <option value="all">All {filter.label}</option>
                  {filter.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* Clear Filters */}
          {(activeFilterCount > 0 || searchQuery) && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={clearFilters}
                className={`text-sm font-medium ${
                  isDarkMode ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-700'
                }`}
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results count */}
      <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
        Showing {filteredData.length} of {data.length} results
        {activeFilterCount > 0 && (
          <span className="ml-2">
            ({activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} applied)
          </span>
        )}
      </div>
    </div>
  );
};

// Simple Search Input Component
export const SimpleSearch = ({ 
  value, 
  onChange, 
  placeholder = "Search...",
  isDarkMode 
}) => {
  return (
    <div className="relative">
      <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
        isDarkMode ? 'text-gray-500' : 'text-gray-400'
      }`} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full pl-9 pr-4 py-2 rounded-lg border text-sm transition ${
          isDarkMode 
            ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
        } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none`}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full ${
            isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          }`}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};

// Filter Dropdown Component
export const FilterDropdown = ({
  label,
  value,
  options,
  onChange,
  isDarkMode
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(o => o.value === value);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition ${
          value !== 'all'
            ? 'bg-blue-500 border-blue-500 text-white'
            : isDarkMode 
              ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700' 
              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
        }`}
      >
        <span>{selectedOption?.label || label}</span>
        <ChevronDown className={`w-4 h-4 transition ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className={`absolute left-0 top-full mt-1 w-48 rounded-lg shadow-xl border z-50 py-1 ${
            isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm transition ${
                  isDarkMode 
                    ? 'text-gray-300 hover:bg-gray-700' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>{option.label}</span>
                {value === option.value && (
                  <Check className="w-4 h-4 text-blue-500" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default AdvancedFilters;
