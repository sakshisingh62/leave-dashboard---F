import React from 'react';

// Skeleton loading components
export const Skeleton = ({ className = '', variant = 'rect' }) => {
  const baseClasses = 'animate-pulse bg-gray-200 dark:bg-gray-700';
  
  const variants = {
    rect: 'rounded',
    circle: 'rounded-full',
    text: 'rounded h-4'
  };
  
  return (
    <div className={`${baseClasses} ${variants[variant]} ${className}`} />
  );
};

// Card skeleton
export const CardSkeleton = ({ isDarkMode }) => (
  <div className={`p-6 rounded-xl shadow-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
    <div className="flex items-center gap-4 mb-4">
      <Skeleton variant="circle" className="w-12 h-12" />
      <div className="flex-1">
        <Skeleton variant="text" className="w-3/4 mb-2" />
        <Skeleton variant="text" className="w-1/2" />
      </div>
    </div>
    <Skeleton variant="rect" className="h-20 w-full mb-4" />
    <div className="flex gap-2">
      <Skeleton variant="rect" className="h-8 w-20" />
      <Skeleton variant="rect" className="h-8 w-20" />
    </div>
  </div>
);

// Stats skeleton
export const StatsSkeleton = ({ isDarkMode }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
    {[1, 2, 3, 4].map(i => (
      <div key={i} className={`p-4 rounded-xl shadow-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <div className="flex items-center justify-between mb-3">
          <Skeleton variant="circle" className="w-10 h-10" />
          <Skeleton variant="text" className="w-12" />
        </div>
        <Skeleton variant="text" className="w-16 h-8 mb-2" />
        <Skeleton variant="text" className="w-24" />
      </div>
    ))}
  </div>
);

// Table skeleton
export const TableSkeleton = ({ rows = 5, isDarkMode }) => (
  <div className={`rounded-xl shadow-lg overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
    <div className={`p-4 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
      <div className="flex gap-4">
        <Skeleton variant="rect" className="h-8 flex-1" />
        <Skeleton variant="rect" className="h-8 w-24" />
        <Skeleton variant="rect" className="h-8 w-24" />
      </div>
    </div>
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="p-4 flex items-center gap-4">
          <Skeleton variant="circle" className="w-10 h-10" />
          <div className="flex-1">
            <Skeleton variant="text" className="w-3/4 mb-2" />
            <Skeleton variant="text" className="w-1/2" />
          </div>
          <Skeleton variant="rect" className="h-6 w-20" />
          <Skeleton variant="rect" className="h-8 w-24" />
        </div>
      ))}
    </div>
  </div>
);

// Leave card skeleton
export const LeaveCardSkeleton = ({ isDarkMode }) => (
  <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <Skeleton variant="circle" className="w-10 h-10" />
        <div>
          <Skeleton variant="text" className="w-32 mb-1" />
          <Skeleton variant="text" className="w-24" />
        </div>
      </div>
      <Skeleton variant="rect" className="h-6 w-20 rounded-full" />
    </div>
    <Skeleton variant="rect" className="h-16 w-full mb-3" />
    <div className="flex justify-between items-center">
      <Skeleton variant="text" className="w-32" />
      <div className="flex gap-2">
        <Skeleton variant="rect" className="h-8 w-20" />
        <Skeleton variant="rect" className="h-8 w-20" />
      </div>
    </div>
  </div>
);

// Dashboard skeleton
export const DashboardSkeleton = ({ isDarkMode }) => (
  <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
    {/* Header skeleton */}
    <div className={`shadow-sm border-b p-4 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Skeleton variant="circle" className="w-10 h-10" />
          <div>
            <Skeleton variant="text" className="w-32 mb-1" />
            <Skeleton variant="text" className="w-24" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton variant="circle" className="w-10 h-10" />
          <Skeleton variant="circle" className="w-10 h-10" />
          <Skeleton variant="circle" className="w-10 h-10" />
        </div>
      </div>
    </div>
    
    <div className="max-w-7xl mx-auto p-6">
      {/* Tabs skeleton */}
      <div className="flex gap-2 mb-6">
        {[1, 2, 3, 4, 5].map(i => (
          <Skeleton key={i} variant="rect" className="h-10 w-24 rounded-lg" />
        ))}
      </div>
      
      {/* Stats skeleton */}
      <StatsSkeleton isDarkMode={isDarkMode} />
      
      {/* Content skeleton */}
      <div className="mt-6 space-y-4">
        {[1, 2, 3].map(i => (
          <LeaveCardSkeleton key={i} isDarkMode={isDarkMode} />
        ))}
      </div>
    </div>
  </div>
);

// Chart skeleton
export const ChartSkeleton = ({ isDarkMode, height = 250 }) => (
  <div className={`p-6 rounded-xl shadow-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
    <Skeleton variant="text" className="w-48 h-6 mb-4" />
    <div style={{ height }} className="flex items-end justify-around gap-2">
      {Array.from({ length: 7 }).map((_, i) => (
        <Skeleton 
          key={i} 
          variant="rect" 
          className="flex-1" 
          style={{ height: `${30 + Math.random() * 70}%` }} 
        />
      ))}
    </div>
  </div>
);

// Profile skeleton
export const ProfileSkeleton = ({ isDarkMode }) => (
  <div className={`p-6 rounded-xl shadow-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
    <div className="flex flex-col items-center mb-6">
      <Skeleton variant="circle" className="w-24 h-24 mb-4" />
      <Skeleton variant="text" className="w-32 h-6 mb-2" />
      <Skeleton variant="text" className="w-48" />
    </div>
    <div className="space-y-4">
      {[1, 2, 3].map(i => (
        <div key={i}>
          <Skeleton variant="text" className="w-20 mb-2" />
          <Skeleton variant="rect" className="h-10 w-full" />
        </div>
      ))}
    </div>
  </div>
);

// Animated components
export const FadeIn = ({ children, delay = 0, className = '' }) => (
  <div 
    className={`animate-fadeIn ${className}`}
    style={{ animationDelay: `${delay}ms` }}
  >
    {children}
  </div>
);

export const SlideUp = ({ children, delay = 0, className = '' }) => (
  <div 
    className={`animate-slideUp ${className}`}
    style={{ animationDelay: `${delay}ms` }}
  >
    {children}
  </div>
);

export const ScaleIn = ({ children, delay = 0, className = '' }) => (
  <div 
    className={`animate-scaleIn ${className}`}
    style={{ animationDelay: `${delay}ms` }}
  >
    {children}
  </div>
);

// Pulse dot for notifications
export const PulseDot = ({ color = 'bg-red-500' }) => (
  <span className="relative flex h-3 w-3">
    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${color} opacity-75`}></span>
    <span className={`relative inline-flex rounded-full h-3 w-3 ${color}`}></span>
  </span>
);

// Loading spinner
export const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };
  
  return (
    <div className={`${sizes[size]} ${className}`}>
      <div className="w-full h-full border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
    </div>
  );
};

export default {
  Skeleton,
  CardSkeleton,
  StatsSkeleton,
  TableSkeleton,
  LeaveCardSkeleton,
  DashboardSkeleton,
  ChartSkeleton,
  ProfileSkeleton,
  FadeIn,
  SlideUp,
  ScaleIn,
  PulseDot,
  LoadingSpinner
};
