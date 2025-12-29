import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Users, CheckCircle, XCircle, Clock, Download, Filter, Search } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AttendanceManagement = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [attendanceData, setAttendanceData] = useState({});
  const [statistics, setStatistics] = useState({
    totalStudents: 0,
    presentCount: 0,
    absentCount: 0,
    leaveCount: 0,
    notMarkedCount: 0
  });

  const fetchBatches = () => {
    // Mock batches - replace with actual API call if you have a batches endpoint
    setBatches(['2021', '2022', '2023', '2024']);
  };

  const fetchAttendanceData = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        date: selectedDate
      });
      
      if (selectedBatch) params.append('batch', selectedBatch);
      if (selectedSubject) params.append('subjectId', selectedSubject);

      const response = await axios.get(`/api/attendance/all?${params.toString()}`);
      
      if (response.data.success) {
        const data = response.data.data;
        setStudents(data);
        
        // Build attendance map
        const attMap = {};
        data.forEach(item => {
          if (item.student) {
            attMap[item.student._id] = item.attendance?.status || null;
          }
        });
        setAttendanceData(attMap);
        
        // Calculate statistics
        const total = data.length;
        const present = data.filter(d => d.attendance?.status === 'present').length;
        const absent = data.filter(d => d.attendance?.status === 'absent').length;
        const leave = data.filter(d => d.attendance?.status === 'leave').length;
        const notMarked = data.filter(d => !d.attendance).length;
        
        setStatistics({
          totalStudents: total,
          presentCount: present,
          absentCount: absent,
          leaveCount: leave,
          notMarkedCount: notMarked
        });
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
      alert('Error loading attendance data');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedBatch, selectedSubject]);

  // Fetch batches on mount
  useEffect(() => {
    fetchBatches();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchAttendanceData();
    }
  }, [selectedDate, selectedBatch, selectedSubject, fetchAttendanceData]);

  const handleAttendanceChange = async (studentId, status) => {
    try {
      // Update local state immediately
      setAttendanceData(prev => ({
        ...prev,
        [studentId]: status
      }));

      // Save to backend
      await axios.post('/api/attendance/mark', {
        studentId,
        date: selectedDate,
        status,
        subjectId: selectedSubject || undefined
      });

      // Refresh data to get updated statistics
      fetchAttendanceData();
    } catch (error) {
      console.error('Error marking attendance:', error);
      alert('Error saving attendance');
      // Revert on error
      fetchAttendanceData();
    }
  };

  const handleBulkMarkAll = async (status) => {
    if (!window.confirm(`Mark all students as ${status}?`)) return;

    try {
      const attendanceRecords = students.map(s => ({
        studentId: s.student._id,
        status,
        remarks: `Bulk marked as ${status}`
      }));

      await axios.post('/api/attendance/bulk-mark', {
        attendanceRecords,
        date: selectedDate,
        subjectId: selectedSubject || undefined
      });

      alert('Bulk attendance marked successfully');
      fetchAttendanceData();
    } catch (error) {
      console.error('Error bulk marking:', error);
      alert('Error marking bulk attendance');
    }
  };

  const filteredStudents = students.filter(s =>
    s.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.student?.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.student?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'bg-green-100 text-green-800 border-green-300';
      case 'absent': return 'bg-red-100 text-red-800 border-red-300';
      case 'leave': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Hero Header */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 p-6 md:p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-10 rounded-full"></div>
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white opacity-10 rounded-full"></div>
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold">Attendance Management</h1>
                    <p className="text-indigo-100">Mark and manage student attendance</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
                <Calendar className="w-5 h-5" />
                <span>{new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Cards - Modern Design */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-6">
          <motion.div
            whileHover={{ scale: 1.03, y: -5 }}
            className="group relative bg-white p-4 md:p-5 rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-100 to-transparent rounded-bl-full opacity-60"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-gray-900">{statistics.totalStudents}</p>
              <p className="text-xs md:text-sm text-gray-500 mt-1">Total Students</p>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.03, y: -5 }}
            className="group relative bg-white p-4 md:p-5 rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-emerald-100 to-transparent rounded-bl-full opacity-60"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-200 group-hover:scale-110 transition-transform duration-300">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-emerald-600">{statistics.presentCount}</p>
              <p className="text-xs md:text-sm text-gray-500 mt-1">Present</p>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.03, y: -5 }}
            className="group relative bg-white p-4 md:p-5 rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-red-100 to-transparent rounded-bl-full opacity-60"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg shadow-red-200 group-hover:scale-110 transition-transform duration-300">
                  <XCircle className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-red-600">{statistics.absentCount}</p>
              <p className="text-xs md:text-sm text-gray-500 mt-1">Absent</p>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.03, y: -5 }}
            className="group relative bg-white p-4 md:p-5 rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-amber-100 to-transparent rounded-bl-full opacity-60"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-200 group-hover:scale-110 transition-transform duration-300">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-amber-600">{statistics.leaveCount}</p>
              <p className="text-xs md:text-sm text-gray-500 mt-1">On Leave</p>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.03, y: -5 }}
            className="group relative bg-white p-4 md:p-5 rounded-2xl shadow-lg border border-gray-100 overflow-hidden col-span-2 md:col-span-1"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-slate-100 to-transparent rounded-bl-full opacity-60"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-slate-500 to-slate-600 rounded-xl shadow-lg shadow-slate-200 group-hover:scale-110 transition-transform duration-300">
                  <Clock className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-slate-600">{statistics.notMarkedCount}</p>
              <p className="text-xs md:text-sm text-gray-500 mt-1">Not Marked</p>
            </div>
          </motion.div>
        </div>

        {/* Filters - Modern Design */}
        <div className="bg-white p-5 md:p-6 rounded-2xl shadow-lg border border-gray-100 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Filter className="w-5 h-5 text-indigo-600" />
            </div>
            <h3 className="font-semibold text-gray-800">Filter & Search</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Date Picker */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline mr-2 w-4 h-4 text-indigo-500" />
                Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
              />
            </div>

            {/* Batch Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Filter className="inline mr-2 w-4 h-4 text-indigo-500" />
                Batch
              </label>
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
              >
                <option value="">All Batches</option>
                {batches.map(batch => (
                  <option key={batch} value={batch}>{batch}</option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Search className="inline mr-2 w-4 h-4 text-indigo-500" />
                Search Student
              </label>
              <input
                type="text"
                placeholder="Name, ID, or Email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
              />
            </div>

            {/* Bulk Actions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quick Actions
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => handleBulkMarkAll('present')}
                  className="flex-1 px-3 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl hover:from-emerald-600 hover:to-emerald-700 text-sm font-medium shadow-md shadow-emerald-200 transition-all duration-300 hover:-translate-y-0.5"
                >
                  All Present
                </button>
                <button
                  onClick={() => handleBulkMarkAll('absent')}
                  className="flex-1 px-3 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 text-sm font-medium shadow-md shadow-red-200 transition-all duration-300 hover:-translate-y-0.5"
                >
                  All Absent
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Attendance Table - Enhanced */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="text-center py-16">
                <div className="relative mx-auto w-16 h-16">
                  <div className="absolute inset-0 rounded-full border-4 border-indigo-100"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
                </div>
                <p className="mt-4 text-gray-600 font-medium">Loading attendance data...</p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-16">
                <div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                  <Users className="text-gray-400 w-10 h-10" />
                </div>
                <p className="text-gray-600 font-medium">No students found</p>
                <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
              </div>
            ) : (
              <table className="min-w-full">
                <thead className="bg-gradient-to-r from-slate-50 to-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Student ID
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Batch
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredStudents.map((item, index) => {
                    const student = item.student;
                    const status = attendanceData[student._id];
                    
                    return (
                      <motion.tr
                        key={student._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="hover:bg-indigo-50/50 transition-colors duration-200"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-semibold text-gray-900 bg-gray-100 px-3 py-1 rounded-lg">
                            {student.studentId || 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-md">
                              {student.name?.charAt(0) || '?'}
                            </div>
                            <span className="text-sm font-medium text-gray-900">{student.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {student.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded-md">
                            {student.batch || 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(status)}`}>
                            {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Not Marked'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => handleAttendanceChange(student._id, 'present')}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 ${
                                status === 'present'
                                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md shadow-emerald-200'
                                  : 'bg-gray-100 text-gray-700 hover:bg-emerald-100 hover:text-emerald-700'
                              }`}
                            >
                              Present
                            </button>
                            <button
                              onClick={() => handleAttendanceChange(student._id, 'absent')}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 ${
                                status === 'absent'
                                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md shadow-red-200'
                                  : 'bg-gray-100 text-gray-700 hover:bg-red-100 hover:text-red-700'
                              }`}
                            >
                              Absent
                            </button>
                            <button
                              onClick={() => handleAttendanceChange(student._id, 'leave')}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 ${
                                status === 'leave'
                                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md shadow-amber-200'
                                  : 'bg-gray-100 text-gray-700 hover:bg-amber-100 hover:text-amber-700'
                              }`}
                            >
                              Leave
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Summary Footer - Enhanced */}
        <div className="mt-6 bg-white p-5 rounded-2xl shadow-lg border border-gray-100">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Users className="w-5 h-5 text-indigo-600" />
              </div>
              <span className="text-sm text-gray-600">
                Showing <span className="font-semibold text-gray-900">{filteredStudents.length}</span> of <span className="font-semibold text-gray-900">{students.length}</span> students
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Calendar className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-sm text-gray-600">
                {new Date(selectedDate).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AttendanceManagement;
