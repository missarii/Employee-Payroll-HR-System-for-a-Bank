// =============================================================================
// Bank HR & Payroll System - Main Application JavaScript
// =============================================================================

const API_BASE = '/api';

// Utility Functions
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// API Helper
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      ...options,
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'API call failed');
    }
    
    return result;
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
}

// Modal Management
function showModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('show');
  }
}

function hideModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('show');
  }
}

// Status Badge Helper
function getStatusBadge(status) {
  const statusMap = {
    'ACTIVE': 'status-active',
    'PENDING': 'status-pending',
    'APPROVED': 'status-approved',
    'REJECTED': 'status-rejected',
    'COMPLETED': 'status-completed',
    'PROCESSED': 'status-pending',
    'PROCESSING': 'status-pending',
    'FAILED': 'status-rejected',
    'PRESENT': 'status-active',
    'LATE': 'status-pending',
    'ABSENT': 'status-rejected'
  };
  
  const className = statusMap[status] || 'status-pending';
  return `<span class="status-badge ${className}">${status}</span>`;
}

// Navigation Active State
function setActiveNavLink() {
  const currentPath = window.location.pathname;
  $$('.nav-btn').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === currentPath) {
      link.classList.add('active');
    }
  });
}

// Close modal on outside click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('show');
  }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  setActiveNavLink();
});

module.exports = { apiCall, showModal, hideModal, getStatusBadge };