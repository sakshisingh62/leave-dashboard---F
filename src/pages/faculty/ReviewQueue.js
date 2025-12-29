import React from 'react';

const ReviewQueue = () => {
  return (
    <div className="fade-in">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Review Queue</h1>
      <div className="bg-white rounded-xl shadow-sm p-8">
        <p className="text-gray-600">Leave requests requiring faculty review will be listed here with:</p>
        <ul className="list-disc list-inside mt-4 space-y-2 text-gray-700">
          <li>Student information and attendance</li>
          <li>Test scores and anti-cheat reports</li>
          <li>AI recommendation</li>
          <li>Approve/Reject actions with comments</li>
        </ul>
      </div>
    </div>
  );
};

export default ReviewQueue;
