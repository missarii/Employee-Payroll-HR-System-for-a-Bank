// =============================================================================
// Employee Management JavaScript
// =============================================================================

let employees = [];

// Load employees on page load
document.addEventListener('DOMContentLoaded', () => {
  loadEmployees();
  setupEventListeners();
});

function setupEventListeners() {
  // Search functionality
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      filterEmployees(e.target.value);
    });
  }

  // Add employee form submission
  const form = document.getElementById('addEmployeeForm');
  if (form) {
    form.addEventListener('submit', handleAddEmployee);
  }
}

// Load all employees
async function loadEmployees() {
  try {
    const result = await apiCall('/employees');
    if (result.success) {
      employees = result.data;
      renderEmployees(employees);
    }
  } catch (error) {
    showError('Failed to load employees: ' + error.message);
  }
}

// Render employees table
function renderEmployees(employeesToRender) {
  const tbody = document.getElementById('employeesTableBody');
  
  if (employeesToRender.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center">No employees found</td></tr>';
    return;
  }

  tbody.innerHTML = employeesToRender.map(emp => `
    <tr>
      <td>${emp.EMP_ID}</td>
      <td>${emp.FIRST_NAME} ${emp.LAST_NAME}</td>
      <td>${emp.EMAIL}</td>
      <td>${emp.DEPARTMENT || '-'}</td>
      <td>${emp.JOB_TITLE || '-'}</td>
      <td>${getStatusBadge(emp.STATUS)}</td>
      <td>
        <div class="action-buttons">
          <button onclick="viewEmployee('${emp.EMP_ID}')" class="btn btn-sm btn-primary">View</button>
          ${emp.STATUS === 'ACTIVE' ? 
            `<button onclick="updateEmployeeStatus('${emp.EMP_ID}', 'INACTIVE')" class="btn btn-sm btn-secondary">Deactivate</button>` :
            `<button onclick="updateEmployeeStatus('${emp.EMP_ID}', 'ACTIVE')" class="btn btn-sm btn-success">Activate</button>`
          }
        </div>
      </td>
    </tr>
  `).join('');
}

// Filter employees by search term
function filterEmployees(searchTerm) {
  const filtered = employees.filter(emp => 
    emp.FIRST_NAME.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.LAST_NAME.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.EMAIL.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.EMP_ID.toLowerCase().includes(searchTerm.toLowerCase())
  );
  renderEmployees(filtered);
}

// Show add employee modal
function showAddEmployeeModal() {
  showModal('addEmployeeModal');
}

// Close add employee modal
function closeAddEmployeeModal() {
  hideModal('addEmployeeModal');
  document.getElementById('addEmployeeForm').reset();
}

// Handle add employee form submission
async function handleAddEmployee(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const employeeData = {
    empId: formData.get('empId'),
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    hireDate: formData.get('hireDate'),
    jobTitle: formData.get('jobTitle'),
    department: formData.get('department'),
    managerId: formData.get('managerId'),
    bankAccounts: formData.get('bankName') ? [{
      accountId: 'ACCT' + Date.now(),
      bankName: formData.get('bankName'),
      accountNumber: formData.get('accountNumber'),
      ifscCode: formData.get('ifscCode'),
      accountType: 'SAVINGS',
      isPrimary: 'Y'
    }] : []
  };

  try {
    const result = await apiCall('/employees', {
      method: 'POST',
      body: JSON.stringify(employeeData)
    });

    if (result.success) {
      showSuccess('Employee created successfully!');
      closeAddEmployeeModal();
      loadEmployees();
    }
  } catch (error) {
    showError('Failed to create employee: ' + error.message);
  }
}

// View employee details
function viewEmployee(empId) {
  window.location.href = `/employees/${empId}`;
}

// Update employee status
async function updateEmployeeStatus(empId, newStatus) {
  try {
    const result = await apiCall(`/employees/${empId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status: newStatus })
    });

    if (result.success) {
      showSuccess(`Employee ${empId} status updated to ${newStatus}`);
      loadEmployees();
    }
  } catch (error) {
    showError('Failed to update status: ' + error.message);
  }
}

// Show error message
function showError(message) {
  const existingError = document.querySelector('.error');
  if (existingError) {
    existingError.remove();
  }

  const errorDiv = document.createElement('div');
  errorDiv.className = 'error';
  errorDiv.textContent = message;
  
  const container = document.querySelector('.container');
  container.insertBefore(errorDiv, container.firstChild);
  
  setTimeout(() => errorDiv.remove(), 5000);
}

// Show success message
function showSuccess(message) {
  const existingSuccess = document.querySelector('.success');
  if (existingSuccess) {
    existingSuccess.remove();
  }

  const successDiv = document.createElement('div');
  successDiv.className = 'success';
  successDiv.textContent = message;
  
  const container = document.querySelector('.container');
  container.insertBefore(successDiv, container.firstChild);
  
  setTimeout(() => successDiv.remove(), 5000);
}