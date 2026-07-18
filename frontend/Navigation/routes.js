const express = require('express');
const router = express.Router();
const path = require('path');

// Home page
router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/index.html'));
});

// Dashboard
router.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/dashboard.html'));
});

// Employee pages
router.get('/employees', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/employees.html'));
});

router.get('/employees/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/employee-detail.html'));
});

// Payroll pages
router.get('/payroll', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/payroll.html'));
});

router.get('/payroll/process', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/payroll-process.html'));
});

// Leave pages
router.get('/leave', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/leave.html'));
});

router.get('/leave/requests', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/leave-requests.html'));
});

// Attendance page
router.get('/attendance', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/attendance.html'));
});

// Performance page
router.get('/performance', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/performance.html'));
});

// Reports page
router.get('/reports', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/reports.html'));
});

// API documentation
router.get('/api/docs', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/api-docs.html'));
});

module.exports = router;