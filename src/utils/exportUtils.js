import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

// Helper to format date
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Helper to format status with emoji
const formatStatus = (status) => {
  const statusMap = {
    approved: '✓ Approved',
    rejected: '✗ Rejected',
    pending: '⏳ Pending'
  };
  return statusMap[status] || status;
};

// Export leaves to PDF
export const exportToPDF = (leaves, title = 'Leave Report', userName = '') => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(59, 130, 246); // Blue color
  doc.text('Leave Portal', 14, 20);
  
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(title, 14, 30);
  
  if (userName) {
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated for: ${userName}`, 14, 38);
  }
  
  doc.setFontSize(10);
  doc.text(`Generated on: ${formatDate(new Date())}`, 14, 45);
  
  // Summary stats
  const approved = leaves.filter(l => l.status === 'approved').length;
  const rejected = leaves.filter(l => l.status === 'rejected').length;
  const pending = leaves.filter(l => l.status === 'pending').length;
  const totalDays = leaves.reduce((acc, l) => acc + (l.numberOfDays || 1), 0);
  
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(`Summary: ${leaves.length} Total | ${approved} Approved | ${rejected} Rejected | ${pending} Pending | ${totalDays} Days`, 14, 55);
  
  // Table data
  const tableData = leaves.map((leave, index) => [
    index + 1,
    leave.student?.name || leave.studentName || 'N/A',
    leave.reason?.substring(0, 30) + (leave.reason?.length > 30 ? '...' : ''),
    formatDate(leave.startDate),
    formatDate(leave.endDate),
    leave.numberOfDays || 1,
    leave.status?.charAt(0).toUpperCase() + leave.status?.slice(1)
  ]);
  
  // Generate table
  doc.autoTable({
    startY: 62,
    head: [['#', 'Student', 'Reason', 'Start Date', 'End Date', 'Days', 'Status']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250]
    },
    styles: {
      fontSize: 9,
      cellPadding: 3
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 35 },
      2: { cellWidth: 45 },
      3: { cellWidth: 25 },
      4: { cellWidth: 25 },
      5: { cellWidth: 15 },
      6: { cellWidth: 25 }
    }
  });
  
  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    );
  }
  
  // Save
  const fileName = `leave_report_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
  
  return fileName;
};

// Export leaves to Excel
export const exportToExcel = (leaves, title = 'Leave Report') => {
  // Prepare data
  const data = leaves.map((leave, index) => ({
    '#': index + 1,
    'Student Name': leave.student?.name || leave.studentName || 'N/A',
    'Email': leave.student?.email || 'N/A',
    'Reason': leave.reason,
    'Start Date': formatDate(leave.startDate),
    'End Date': formatDate(leave.endDate),
    'Days': leave.numberOfDays || 1,
    'Status': leave.status?.charAt(0).toUpperCase() + leave.status?.slice(1),
    'Teacher Comment': leave.reviewComment || '-',
    'Submitted On': formatDate(leave.createdAt || leave.startDate)
  }));
  
  // Create workbook
  const wb = XLSX.utils.book_new();
  
  // Summary sheet
  const summaryData = [
    ['Leave Report Summary'],
    [''],
    ['Generated On', formatDate(new Date())],
    ['Total Requests', leaves.length],
    ['Approved', leaves.filter(l => l.status === 'approved').length],
    ['Rejected', leaves.filter(l => l.status === 'rejected').length],
    ['Pending', leaves.filter(l => l.status === 'pending').length],
    ['Total Days', leaves.reduce((acc, l) => acc + (l.numberOfDays || 1), 0)]
  ];
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');
  
  // Data sheet
  const dataSheet = XLSX.utils.json_to_sheet(data);
  
  // Set column widths
  dataSheet['!cols'] = [
    { wch: 5 },   // #
    { wch: 20 },  // Student Name
    { wch: 25 },  // Email
    { wch: 40 },  // Reason
    { wch: 12 },  // Start Date
    { wch: 12 },  // End Date
    { wch: 6 },   // Days
    { wch: 10 },  // Status
    { wch: 30 },  // Comment
    { wch: 12 }   // Submitted On
  ];
  
  XLSX.utils.book_append_sheet(wb, dataSheet, 'Leave Data');
  
  // Generate file
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  
  const fileName = `leave_report_${new Date().toISOString().split('T')[0]}.xlsx`;
  saveAs(blob, fileName);
  
  return fileName;
};

// Export to CSV
export const exportToCSV = (leaves) => {
  const headers = ['#', 'Student', 'Reason', 'Start Date', 'End Date', 'Days', 'Status', 'Comment'];
  
  const csvData = leaves.map((leave, index) => [
    index + 1,
    leave.student?.name || leave.studentName || 'N/A',
    `"${leave.reason?.replace(/"/g, '""')}"`,
    formatDate(leave.startDate),
    formatDate(leave.endDate),
    leave.numberOfDays || 1,
    leave.status,
    `"${(leave.reviewComment || '-').replace(/"/g, '""')}"`
  ]);
  
  const csvContent = [
    headers.join(','),
    ...csvData.map(row => row.join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const fileName = `leave_report_${new Date().toISOString().split('T')[0]}.csv`;
  saveAs(blob, fileName);
  
  return fileName;
};

// Export Button Component
export const ExportButtons = ({ leaves, userName, isDarkMode, className = '' }) => {
  const handleExportPDF = () => {
    const fileName = exportToPDF(leaves, 'Leave History Report', userName);
    console.log(`PDF exported: ${fileName}`);
  };
  
  const handleExportExcel = () => {
    const fileName = exportToExcel(leaves, 'Leave History Report');
    console.log(`Excel exported: ${fileName}`);
  };
  
  return (
    <div className={`flex gap-2 ${className}`}>
      <button
        onClick={handleExportPDF}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isDarkMode 
            ? 'bg-red-900/50 text-red-400 hover:bg-red-900' 
            : 'bg-red-50 text-red-600 hover:bg-red-100'
        }`}
        title="Export to PDF"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M4 18h12V6h-4V2H4v16zm8-16l4 4h-4V2zM2 0h12l4 4v16H2V0z"/>
        </svg>
        PDF
      </button>
      
      <button
        onClick={handleExportExcel}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isDarkMode 
            ? 'bg-green-900/50 text-green-400 hover:bg-green-900' 
            : 'bg-green-50 text-green-600 hover:bg-green-100'
        }`}
        title="Export to Excel"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M3 3h14v14H3V3zm2 2v10h10V5H5zm2 2h2v2H7V7zm4 0h2v2h-2V7zM7 11h2v2H7v-2zm4 0h2v2h-2v-2z"/>
        </svg>
        Excel
      </button>
    </div>
  );
};

export default { exportToPDF, exportToExcel, exportToCSV, ExportButtons };
