// =============================================================================
// Payroll Management JavaScript
// =============================================================================

let payrollPeriods = [];

document.addEventListener('DOMContentLoaded', () => {
  loadPayrollPeriods();
  setupEventListeners();
});

function setupEventListeners() {
  const form = document.getElementById('createPeriodForm');
  if (form) {
    form.addEventListener('submit', handleCreatePeriod);
  }
}

// Load payroll periods
async function loadPayrollPeriods() {
  try {
    const result = await apiCall('/payroll/periods');
    if (result.success) {
      payrollPeriods = result.data;
      renderPayrollPeriods(payrollPeriods);
    }
  } catch (error) {
    showError('Failed to load payroll periods: ' + error.message);
  }
}

// Render payroll periods table
function renderPayrollPeriods(periods) {
  const tbody = document.getElementById('periodsTableBody');
  
  if (periods.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">No payroll periods found</td></tr>';
    return;
  }

  tbody.innerHTML = periods.map(period => `
    <tr>
      <td>${period.PERIOD_ID}</td>
      <td>${period.PERIOD_START}</td>
      <td>${period.PERIOD_END}</td>
      <td>${period.PAY_DATE}</td>
      <td>${getStatusBadge(period.STATUS)}</td>
      <td>
        <div class="action-buttons">
          ${period.STATUS === 'PENDING' || period.STATUS === 'FAILED' ? 
            `<button onclick="processPayroll(${period.PERIOD_ID})" class="btn btn-sm btn-primary">Process</button>` : ''
          }
          ${period.STATUS === 'PROCESSED' || period.STATUS === 'COMPLETED' ? 
            `<button onclick="viewPayrollRecords(${period.PERIOD_ID})" class="btn btn-sm btn-primary">View Records</button>` : ''
          }
          ${period.STATUS === 'PROCESSED' ? 
            `<button onclick="approvePayroll(${period.PERIOD_ID})" class="btn btn-sm btn-success">Approve</button>` : ''
          }
        </div>
      </td>
    </tr>
  `).join('');
}

// Show create period modal
function showCreatePeriodModal() {
  showModal('createPeriodModal');
}

// Close create period modal
function closeCreatePeriodModal() {
  hideModal('createPeriodModal');
  document.getElementById('createPeriodForm').reset();
}

// Handle create period form submission
async function handleCreatePeriod(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const periodData = {
    periodStart: formData.get('periodStart'),
    periodEnd: formData.get('periodEnd'),
    payDate: formData.get('payDate')
  };

  try {
    const result = await apiCall('/payroll/periods', {
      method: 'POST',
      body: JSON.stringify(periodData)
    });

    if (result.success) {
      showSuccess('Payroll period created successfully!');
      closeCreatePeriodModal();
      loadPayrollPeriods();
    }
  } catch (error) {
    showError('Failed to create period: ' + error.message);
  }
}

// Process payroll for a period
async function processPayroll(periodId) {
  if (!confirm('Are you sure you want to process payroll for this period?')) {
    return;
  }

  try {
    const result = await apiCall('/payroll/process', {
      method: 'POST',
      body: JSON.stringify({ periodId })
    });

    if (result.success) {
      showSuccess(`Payroll processed successfully for ${result.data.processedCount} employees`);
      loadPayrollPeriods();
    }
  } catch (error) {
    showError('Failed to process payroll: ' + error.message);
  }
}

// Approve payroll for a period
async function approvePayroll(periodId) {
  if (!confirm('Are you sure you want to approve this payroll?')) {
    return;
  }

  try {
    const result = await apiCall('/payroll/approve', {
      method: 'POST',
      body: JSON.stringify({ periodId })
    });

    if (result.success) {
      showSuccess('Payroll approved successfully!');
      loadPayrollPeriods();
    }
  } catch (error) {
    showError('Failed to approve payroll: ' + error.message);
  }
}

// View payroll records for a period
function viewPayrollRecords(periodId) {
  window.location.href = `/payroll/process?periodId=${periodId}`;
}

// Show error/success messages (inherited from global scope in app.js)
function showError(message) {
  const existingError = document.querySelector('.error');
  if (existingError) existingError.remove();

  const errorDiv = document.createElement('div');
  errorDiv.className = 'error';
  errorDiv.textContent = message;
  
  document.querySelector('.container').insertBefore(errorDiv, document.querySelector('.container').firstChild);
  setTimeout(() => errorDiv.remove(), 5000);
}

function showSuccess(message) {
  const existingSuccess = document.querySelector('.success');
  if (existingSuccess) existingSuccess.remove();

  const successDiv = document.createElement('div');
  successDiv.className = 'success';
  successDiv.textContent = message;
  
  document.querySelector('.container').insertBefore(successDiv, document.querySelector('.container').firstChild);
  setTimeout(() => successDiv.remove(), 5000);
}