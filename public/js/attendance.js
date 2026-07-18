// =============================================================================
// Attendance Management JavaScript
// =============================================================================

let attendanceRecords = [];

document.addEventListener('DOMContentLoaded', () => {
  loadAttendanceRecords();
  setupEventListeners();
});

function setupEventListeners() {
  const form = document.getElementById('markAttendanceForm');
  if (form) {
    form.addEventListener('submit', handleMarkAttendance);
  }
}

// Load attendance records
async function loadAttendanceRecords() {
  try {
    // Load all employees (no specific employee filter for demo)
    const result = await apiCall('/employees');
    if (result.success && result.data.length > 0) {
      const empId = result.data[0].EMP_ID; // Default to first employee for demo
      const attendanceResult = await apiCall(`/attendance/${empId}`);
      if (attendanceResult.success) {
        attendanceRecords = attendanceResult.data;
        renderAttendanceRecords(attendanceRecords);
      }
    }
  } catch (error) {
    showError('Failed to load attendance records: ' + error.message);
  }
}

// Render attendance records table
function renderAttendanceRecords(records) {
  const tbody = document.getElementById('attendanceTableBody');
  
  if (records.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center">No attendance records found</td></tr>';
    return;
  }

  tbody.innerHTML = records.map(record => `
    <tr>
      <td>${record.ATTENDANCE_ID}</td>
      <td>${record.EMP_ID}</td>
      <td>${record.ATTENDANCE_DATE}</td>
      <td>${record.CHECK_IN || '-'}</td>
      <td>${record.CHECK_OUT || '-'}</td>
      <td>${getStatusBadge(record.STATUS)}</td>
      <td>${record.REMARKS || '-'}</td>
    </tr>
  `).join('');
}

// Show mark attendance modal
function showMarkAttendanceModal() {
  showModal('markAttendanceModal');
}

// Close mark attendance modal
function closeMarkAttendanceModal() {
  hideModal('markAttendanceModal');
  document.getElementById('markAttendanceForm').reset();
}

// Handle mark attendance form submission
async function handleMarkAttendance(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const attendanceData = {
    empId: formData.get('empId'),
    date: formData.get('date'),
    checkIn: formData.get('checkIn'),
    checkOut: formData.get('checkOut'),
    remarks: formData.get('remarks')
  };

  try {
    const result = await apiCall('/attendance/mark', {
      method: 'POST',
      body: JSON.stringify(attendanceData)
    });

    if (result.success) {
      showSuccess('Attendance marked successfully!');
      closeMarkAttendanceModal();
      loadAttendanceRecords();
    }
  } catch (error) {
    showError('Failed to mark attendance: ' + error.message);
  }
}