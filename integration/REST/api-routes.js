const express = require('express');
const router = express.Router();

// Middleware imports
const database = require('../../database/db-connection');
const BusinessProcesses = require('../../business-logic/Processes');
const Validator = require('../../business-logic/Validations');
const BusinessRules = require('../../business-logic/Rules');

// Initialize business logic layer
let processes, validator, rules;

// Middleware to initialize dependencies
router.use(async (req, res, next) => {
  try {
    if (!processes) {
      await database.connect();
      validator = new Validator(database);
      rules = new BusinessRules(database);
      processes = new BusinessProcesses(database, validator, rules);
    }
    next();
  } catch (error) {
    res.status(500).json({ error: 'Service initialization failed', message: error.message });
  }
});

// =============================================================================
// EMPLOYEE APIs
// =============================================================================

/**
 * @route   GET /api/employees
 * @desc    Get all employees
 */
router.get('/employees', async (req, res) => {
  try {
    const { department, status, search } = req.query;
    let sql = 'SELECT * FROM EMPLOYEES WHERE 1=1';
    const params = [];

    if (department) {
      sql += ' AND DEPARTMENT = ?';
      params.push(department);
    }
    if (status) {
      sql += ' AND STATUS = ?';
      params.push(status);
    }
    if (search) {
      sql += ' AND (FIRST_NAME LIKE ? OR LAST_NAME LIKE ? OR EMAIL LIKE ? OR EMP_ID LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    sql += ' ORDER BY EMP_ID';
    const employees = await database.all(sql, params);
    res.json({ success: true, data: employees });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch employees', message: error.message });
  }
});

/**
 * @route   GET /api/employees/:id
 * @desc    Get employee by ID
 */
router.get('/employees/:id', async (req, res) => {
  try {
    const employee = await database.get('SELECT * FROM EMPLOYEES WHERE EMP_ID = ?', [req.params.id]);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    // Get banking accounts
    const accounts = await database.all('SELECT * FROM BANKING_ACCOUNTS WHERE EMP_ID = ?', [req.params.id]);
    
    res.json({ success: true, data: { ...employee, bankingAccounts: accounts } });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch employee', message: error.message });
  }
});

/**
 * @route   POST /api/employees
 * @desc    Create new employee
 */
router.post('/employees', async (req, res) => {
  try {
    const result = await processes.createEmployee(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route   PUT /api/employees/:id/status
 * @desc    Update employee status
 */
router.put('/employees/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const result = await processes.updateEmployeeStatus(req.params.id, status);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// =============================================================================
// PAYROLL APIs
// =============================================================================

/**
 * @route   POST /api/payroll/periods
 * @desc    Create payroll period
 */
router.post('/payroll/periods', async (req, res) => {
  try {
    const { periodStart, periodEnd, payDate } = req.body;
    const result = await database.run(
      'INSERT INTO PAYROLL_PERIODS (PERIOD_START, PERIOD_END, PAY_DATE, STATUS) VALUES (?, ?, ?, ?)',
      [periodStart, periodEnd, payDate, 'PENDING']
    );
    res.status(201).json({ success: true, data: { periodId: result.lastID } });
  } catch (error) {
    res.status(400).json({ error: 'Failed to create payroll period', message: error.message });
  }
});

/**
 * @route   GET /api/payroll/periods
 * @desc    Get all payroll periods
 */
router.get('/payroll/periods', async (req, res) => {
  try {
    const periods = await database.all('SELECT * FROM PAYROLL_PERIODS ORDER BY PERIOD_START DESC');
    res.json({ success: true, data: periods });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payroll periods', message: error.message });
  }
});

/**
 * @route   POST /api/payroll/process
 * @desc    Process payroll for a period
 */
router.post('/payroll/process', async (req, res) => {
  try {
    const { periodId, empId } = req.body;
    const result = await processes.processPayroll(periodId, empId);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route   POST /api/payroll/approve
 * @desc    Approve payroll for a period
 */
router.post('/payroll/approve', async (req, res) => {
  try {
    const { periodId } = req.body;
    const result = await processes.approvePayroll(periodId);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route   GET /api/payroll/records/:periodId
 * @desc    Get payroll records for a period
 */
router.get('/payroll/records/:periodId', async (req, res) => {
  try {
    const records = await database.all(`
      SELECT pr.*, e.FIRST_NAME, e.LAST_NAME, e.EMAIL, e.DEPARTMENT
      FROM PAYROLL_RECORDS pr
      JOIN EMPLOYEES e ON pr.EMP_ID = e.EMP_ID
      WHERE pr.PERIOD_ID = ?
      ORDER BY e.EMP_ID
    `, [req.params.periodId]);
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payroll records', message: error.message });
  }
});

// =============================================================================
// LEAVE APIs
// =============================================================================

/**
 * @route   POST /api/leave/requests
 * @desc    Submit leave request
 */
router.post('/leave/requests', async (req, res) => {
  try {
    const result = await processes.submitLeaveRequest(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route   GET /api/leave/requests
 * @desc    Get leave requests
 */
router.get('/leave/requests', async (req, res) => {
  try {
    const { empId, status } = req.query;
    let sql = `
      SELECT lr.*, e.FIRST_NAME, e.LAST_NAME, e.EMAIL, e.DEPARTMENT
      FROM LEAVE_REQUESTS lr
      JOIN EMPLOYEES e ON lr.EMP_ID = e.EMP_ID
      WHERE 1=1
    `;
    const params = [];

    if (empId) {
      sql += ' AND lr.EMP_ID = ?';
      params.push(empId);
    }
    if (status) {
      sql += ' AND lr.STATUS = ?';
      params.push(status);
    }

    sql += ' ORDER BY lr.CREATED_AT DESC';
    const leaves = await database.all(sql, params);
    res.json({ success: true, data: leaves });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leave requests', message: error.message });
  }
});

/**
 * @route   POST /api/leave/approve
 * @desc    Approve leave request
 */
router.post('/leave/approve', async (req, res) => {
  try {
    const { leaveId, approvedBy, comments } = req.body;
    const result = await processes.approveLeaveRequest(leaveId, approvedBy, comments);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route   POST /api/leave/reject
 * @desc    Reject leave request
 */
router.post('/leave/reject', async (req, res) => {
  try {
    const { leaveId, rejectedBy, reason } = req.body;
    const result = await processes.rejectLeaveRequest(leaveId, rejectedBy, reason);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// =============================================================================
// ATTENDANCE APIs
// =============================================================================

/**
 * @route   POST /api/attendance/mark
 * @desc    Mark attendance
 */
router.post('/attendance/mark', async (req, res) => {
  try {
    const result = await processes.markAttendance(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route   GET /api/attendance/:empId
 * @desc    Get attendance records for employee
 */
router.get('/attendance/:empId', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let sql = 'SELECT * FROM ATTENDANCE WHERE EMP_ID = ?';
    const params = [req.params.empId];

    if (startDate) {
      sql += ' AND ATTENDANCE_DATE >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND ATTENDANCE_DATE <= ?';
      params.push(endDate);
    }

    sql += ' ORDER BY ATTENDANCE_DATE DESC';
    const records = await database.all(sql, params);
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch attendance', message: error.message });
  }
});

// =============================================================================
// PERFORMANCE APIs
// =============================================================================

/**
 * @route   POST /api/performance/reviews
 * @desc    Create performance review
 */
router.post('/performance/reviews', async (req, res) => {
  try {
    const result = await processes.createPerformanceReview(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route   GET /api/performance/reviews/:empId
 * @desc    Get performance reviews for employee
 */
router.get('/performance/reviews/:empId', async (req, res) => {
  try {
    const reviews = await database.all(
      'SELECT * FROM PERFORMANCE_REVIEWS WHERE EMP_ID = ? ORDER BY REVIEW_DATE DESC',
      [req.params.empId]
    );
    res.json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch performance reviews', message: error.message });
  }
});

// =============================================================================
// REGULATORY REPORT APIs
// =============================================================================

/**
 * @route   POST /api/reports/regulatory
 * @desc    Generate regulatory report
 */
router.post('/reports/regulatory', async (req, res) => {
  try {
    const { reportType, reportPeriod } = req.body;
    const result = await processes.generateRegulatoryReport(reportType, reportPeriod);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route   GET /api/reports/regulatory
 * @desc    Get regulatory reports
 */
router.get('/reports/regulatory', async (req, res) => {
  try {
    const reports = await database.all('SELECT * FROM REGULATORY_REPORTS ORDER BY GENERATED_DATE DESC');
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports', message: error.message });
  }
});

// =============================================================================
// DASHBOARD APIs
// =============================================================================

/**
 * @route   GET /api/dashboard/stats
 * @desc    Get dashboard statistics
 */
router.get('/dashboard/stats', async (req, res) => {
  try {
    const [employeeCount, leaveCount, attendanceToday, payrollCount] = await Promise.all([
      database.get('SELECT COUNT(*) as count FROM EMPLOYEES WHERE STATUS = ?', ['ACTIVE']),
      database.get('SELECT COUNT(*) as count FROM LEAVE_REQUESTS WHERE STATUS = ?', ['PENDING']),
      database.get('SELECT COUNT(*) as count FROM ATTENDANCE WHERE ATTENDANCE_DATE = ?', [new Date().toISOString().split('T')[0]]),
      database.get('SELECT COUNT(*) as count FROM PAYROLL_RECORDS WHERE STATUS = ?', ['PROCESSED'])
    ]);

    res.json({
      success: true,
      data: {
        totalEmployees: employeeCount.count,
        pendingLeaves: leaveCount.count,
        todayAttendance: attendanceToday.count,
        processedPayrolls: payrollCount.count
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats', message: error.message });
  }
});

module.exports = router;