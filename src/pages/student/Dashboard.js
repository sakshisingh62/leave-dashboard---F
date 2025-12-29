import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { leaveAPI, analyticsAPI } from '../../api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  Calendar,
  BarChart
} from 'lucide-react';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, leavesResponse] = await Promise.all([
        analyticsAPI.getDashboard(),
        leaveAPI.getMyRequests()
      ]);

      setStats(statsResponse.data.data);
      setRecentLeaves(leavesResponse.data.data.slice(0, 5));
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      approved: { bg: 'bg-success-100', text: 'text-success-700', label: 'Approved' },
      rejected: { bg: 'bg-danger-100', text: 'text-danger-700', label: 'Rejected' },
      pending: { bg: 'bg-warning-100', text: 'text-warning-700', label: 'Pending' },
      test_assigned: { bg: 'bg-primary-100', text: 'text-primary-700', label: 'Test Assigned' },
      test_in_progress: { bg: 'bg-primary-100', text: 'text-primary-700', label: 'Test In Progress' },
      test_completed: { bg: 'bg-info-100', text: 'text-info-700', label: 'Test Completed' },
      faculty_review: { bg: 'bg-warning-100', text: 'text-warning-700', label: 'Under Review' }
    };

    const statusInfo = statusMap[status] || { bg: 'bg-gray-100', text: 'text-gray-700', label: status };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusInfo.bg} ${statusInfo.text}`}>
        {statusInfo.label}
      </span>
    );
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="fade-in">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <p className="text-gray-600 mt-1">Here's your leave management overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Requests</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalRequests || 0}</h3>
            </div>
            <div className="bg-primary-100 p-3 rounded-lg">
              <FileText className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Approved</p>
              <h3 className="text-3xl font-bold text-success-600 mt-2">{stats?.approvedRequests || 0}</h3>
            </div>
            <div className="bg-success-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-success-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Pending</p>
              <h3 className="text-3xl font-bold text-warning-600 mt-2">{stats?.pendingRequests || 0}</h3>
            </div>
            <div className="bg-warning-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-warning-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Attendance</p>
              <h3 className="text-3xl font-bold text-primary-600 mt-2">{stats?.attendance?.toFixed(1) || 100}%</h3>
            </div>
            <div className="bg-primary-100 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Performance Card */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-xl shadow-lg p-6 mb-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold mb-2">Average Test Score</h3>
            <p className="text-4xl font-bold">{stats?.averageTestScore || 0}%</p>
            <p className="text-primary-100 mt-2">Keep up the good work!</p>
          </div>
          <BarChart className="w-20 h-20 opacity-20" />
        </div>
      </div>

      {/* Recent Leave Requests */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Recent Leave Requests</h2>
          <Link to="/leave/request" className="btn btn-primary">
            New Request
          </Link>
        </div>

        {recentLeaves.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No leave requests yet</p>
            <Link to="/leave/request" className="btn btn-primary mt-4">
              Request Your First Leave
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentLeaves.map((leave) => (
              <div key={leave._id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900">
                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                      </h3>
                      {getStatusBadge(leave.status)}
                    </div>
                    <p className="text-gray-600 text-sm mb-2">{leave.reason}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Type: {leave.leaveType}</span>
                      <span>•</span>
                      <span>Missed Lectures: {leave.missedLectures?.length || 0}</span>
                      {leave.testResults?.overallScore && (
                        <>
                          <span>•</span>
                          <span>Test Score: {leave.testResults.overallScore}%</span>
                        </>
                      )}
                    </div>
                  </div>
                  <Link 
                    to={`/leave/${leave._id}`}
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
