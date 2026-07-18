// =============================================================================
// Reports Management JavaScript
// =============================================================================

let reports = [];

document.addEventListener('DOMContentLoaded', () => {
  loadReports();
  setupEventListeners();
});

function setupEventListeners() {
  const form = document.getElementById('generateReportForm');
  if (form) {
    form.addEventListener('submit', handleGenerateReport);
  }
}

// Load reports
async function loadReports() {
  try {
    const result = await apiCall('/reports/regulatory');
    if (result.success) {
      reports = result.data;
      renderReports(reports);
    }
  } catch (error) {
    showError('Failed to load reports: ' + error.message);
  }
}

// Render reports table
function renderReports(reportsToRender) {
  const tbody = document.getElementById('reportsTableBody');
  
  if (reportsToRender.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center">No reports found</td></tr>';
    return;
  }

  tbody.innerHTML = reportsToRender.map(report => `
    <tr>
      <td>${report.REPORT_ID}</td>
      <td>${report.REPORT_TYPE}</td>
      <td>${report.REPORT_PERIOD}</td>
      <td>${report.GENERATED_DATE}</td>
      <td>${getStatusBadge(report.STATUS)}</td>
    </tr>
  `).join('');
}

// Show generate report modal
function showGenerateReportModal() {
  showModal('generateReportModal');
}

// Close generate report modal
function closeGenerateReportModal() {
  hideModal('generateReportModal');
  document.getElementById('generateReportForm').reset();
}

// Handle generate report form submission
async function handleGenerateReport(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const reportData = {
    reportType: formData.get('reportType'),
    reportPeriod: formData.get('reportPeriod')
  };

  try {
    const result = await apiCall('/reports/regulatory', {
      method: 'POST',
      body: JSON.stringify(reportData)
    });

    if (result.success) {
      showSuccess(`Report generated successfully! ${result.data.recordCount} records included.`);
      closeGenerateReportModal();
      loadReports();
    }
  } catch (error) {
    showError('Failed to generate report: ' + error.message);
  }
}