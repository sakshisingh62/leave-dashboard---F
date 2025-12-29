import React from 'react';

const FacultyDashboard = () => {
  return (
    <div className="fade-in">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Faculty Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-gray-500 text-sm font-medium">Pending Reviews</h3>
          <p className="text-3xl font-bold text-warning-600 mt-2">12</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-gray-500 text-sm font-medium">Approved Today</h3>
          <p className="text-3xl font-bold text-success-600 mt-2">8</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-gray-500 text-sm font-medium">Avg Test Score</h3>
          <p className="text-3xl font-bold text-primary-600 mt-2">78%</p>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-8">
        <p className="text-gray-600">Faculty dashboard features:</p>
        <ul className="list-disc list-inside mt-4 space-y-2 text-gray-700">
          <li>Review pending leave requests</li>
          <li>View student performance analytics</li>
          <li>Batch-wise statistics</li>
          <li>Common weak topics analysis</li>
        </ul>
      </div>
    </div>
  );
};

export default FacultyDashboard;
