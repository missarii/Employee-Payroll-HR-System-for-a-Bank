// =============================================================================
// Leave Management JavaScript
// =============================================================================

let leaveRequests = [];

document.addEventListener('DOMContentLoaded', () => {
  loadLeaveRequests();
  setupEventListeners();
});

function setupEventListeners() {
  const form = document.getElementById('requestLeaveForm');
  if (form) {
    form.addEventListener('submit', handleRequestLeave);
  }
}

// Load leave requests
async function loadLeaveRequests() {
  try {
    const result = await apiCall('/leave/requests');
    if (result.success) {
      leaveRequests = result.data;
      renderLeaveRequests(leaveRequests);
    }
  } catch (error) {
    showError('Failed to load leave requests: ' + error.message);
  }
}

// Render leave requests table
function renderLeaveRequests(leaves) {
  const tbody = document.getElementById('leaveTableBody');
  
  if (leaves.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-center">No leave requests found</td></tr>';
    return;
  }

  tbody.innerHTML = leaves.map(leave => `
    <tr>
      <td>${leave.LEAVE_ID}</td>
      <td>${leave.FIRST_NAME} ${leave.LAST_NAME}<br><small>${leave.EMP_ID}</small></td>
      <td>${leave.LEAVE_TYPE}</td>
      <td>${leave.START_DATE}</td>
      <td>${leave.END_DATE}</td>
      <td>${leave.REASON || '-'}</td>
      <td>${getStatusBadge(leave.STATUS)}</td>
      <td>
        <div class="action-buttons">
          ${leave.STATUS === 'PENDING' ? `
            <button onclick="approveLeave(${leave.LEAVE_ID})" class="btn btn-sm btn-success">Approve</button>
            <button onclick="rejectLeave(${leave.LEAVE_ID})" class="btn btn-sm btn-danger">Reject</button>
          ` : '-'}
        </div>
      </td>
    </tr>
  `).join('');
}

// Show request leave modal
function showRequestLeaveModal() {
  showModal('requestLeaveModal');
}

// Close request leave modal
function closeRequestLeaveModal() {
  hideModal('requestLeaveModal');
  document.getElementById('requestLeaveForm').reset();
}

// Handle request leave form submission
async function handleRequestLeave(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const leaveData = {
    empId: formData.get('empId'),
    leaveType: formData.get('leaveType'),
    startDate: formData.get('startDate'),
    endDate: formData.get('endDate'),
    reason: formData.get('reason')
  };

  try {
    const result = await apiCall('/leave/requests', {
      method: 'POST',
      body: JSON.stringify(leaveData)
    });

    if (result.success) {
      showSuccess('Leave request submitted successfully!');
      closeRequestLeaveModal();
      loadLeaveRequests();
    }
  } catch (error) {
    showError('Failed to submit leave request: ' + error.message);
  }
}

// Approve leave request
async function approveLeave(leaveId) {
  const approvedBy = prompt('Enter your Employee ID (approver):');
  if (!approvedBy) return;

  try {
    const result = await apiCall('/leave/approve', {
      method: 'POST',
      body: JSON.stringify({ leaveId, approvedBy })
    });

    if (result.success) {
      showSuccess('Leave request approved!');
      loadLeaveRequests();
    }
  } catch (error) {
    showError('Failed to approve leave: ' + error.message);
  }
}

// Reject leave request
async function rejectLeave(leaveId) {
  const rejectedBy = prompt('Enter your Employee ID (rejector):');
  if (!rejectedBy) return;

  const reason = prompt('Enter reason for rejection:');
  if (!reason) return;

  try {
    const result = await apiCall('/leave/reject', {
      method: 'POST',
      body: JSON.stringify({ leaveId, rejectedBy, reason })
    });

    if (result.success) {
      showSuccess('Leave request rejected');
      loadLeaveRequests();
    }
  } catch (error) {
    showError('Failed to reject leave: ' + error.message);
  }
}