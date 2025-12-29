import React from 'react';

const Analytics = () => {
  return (
    <div className="fade-in">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Analytics</h1>
      <div className="bg-white rounded-xl shadow-sm p-8">
        <p className="text-gray-600">Analytics dashboard will feature:</p>
        <ul className="list-disc list-inside mt-4 space-y-2 text-gray-700">
          <li>Leave approval trends (charts)</li>
          <li>Batch-wise performance comparison</li>
          <li>Topic-wise difficulty analysis</li>
          <li>Student risk scores</li>
          <li>Automated vs manual approvals ratio</li>
        </ul>
      </div>
    </div>
  );
};

export default Analytics;
