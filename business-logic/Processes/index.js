/**
 * Business Logic Layer - Processes
 * PeopleSoft PeopleCode equivalent for business processes
 */

class BusinessProcesses {
  constructor(db, validator, rules) {
    this.db = db;
    this.validator = validator;
    this.rules = rules;
  }

  // =============================================================================
  // EMPLOYEE MANAGEMENT PROCESSES
  // =============================================================================

  async createEmployee(employeeData) {
    try {
      // Validate email format
      const emailValidation = this.validator.validateEmployeeEmail(employeeData.email);
      if (!emailValidation.valid) {
        throw new Error(emailValidation.message);
      }

      // Check for duplicate email
      if (await this.validator.isDuplicateEmail(employeeData.email)) {
        throw new Error('Email already exists');
      }

      // Check for duplicate employee ID
      if (await this.validator.isDuplicateEmpId(employeeData.empId)) {
        throw new Error('Employee ID already exists');
      }

      // Validate status
      const statusValidation = this.validator.validateEmployeeStatus(employeeData.status || 'ACTIVE');
      if (!statusValidation.valid) {
        throw new Error(statusValidation.message);
      }

      // Get salary grade if job title provided
      let salaryGrade = employeeData.salaryGrade;
      if (!salaryGrade && employeeData.jobTitle) {
        salaryGrade = this.rules.getSalaryGradeForDesignation(employeeData.jobTitle);
      }

      // Insert employee with status default
      const sql = `
        INSERT INTO EMPLOYEES (EMP_ID, FIRST_NAME, LAST_NAME, EMAIL, PHONE, HIRE_DATE, JOB_TITLE, DEPARTMENT, MANAGER_ID, SALARY_GRADE, STATUS)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      const params = [
        employeeData.empId,
        employeeData.firstName,
        employeeData.lastName,
        employeeData.email,
        employeeData.phone || null,
        employeeData.hireDate,
        employeeData.jobTitle || null,
        employeeData.department || null,
        employeeData.managerId || null,
        salaryGrade,
        employeeData.status || 'ACTIVE'
      ];

      const result = await this.db.run(sql, params);
      
      // Create banking account if provided
      if (employeeData.bankAccounts && employeeData.bankAccounts.length > 0) {
        for (const account of employeeData.bankAccounts) {
          const accountValidation = this.validator.validateBankAccount(account.accountNumber, account.ifscCode);
          if (!accountValidation.valid) {
            throw new Error(accountValidation.message);
          }
          
          await this.db.run(
            'INSERT INTO BANKING_ACCOUNTS (ACCOUNT_ID, EMP_ID, BANK_NAME, ACCOUNT_NUMBER, IFSC_CODE, ACCOUNT_TYPE, IS_PRIMARY) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [
              account.accountId,
              employeeData.empId,
              account.bankName,
              account.accountNumber,
              account.ifscCode,
              account.accountType || 'SAVINGS',
              account.isPrimary || 'N'
            ]
          );
        }
      }

      // Log the creation
      await this.db.run(
        'INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES) VALUES (?, ?, ?, ?, ?, ?)',
        ['EMPLOYEES', 'CREATE', employeeData.empId, 'SYSTEM', new Date(), 
          `Created employee: ${employeeData.firstName} ${employeeData.lastName}`]
      );

      return { success: true, employeeId: employeeData.empId, changes: result.changes };
    } catch (error) {
      throw new Error(`Failed to create employee: ${error.message}`);
    }
  }

  async updateEmployeeStatus(empId, newStatus) {
    try {
      const validation = this.validator.validateEmployeeStatus(newStatus);
      if (!validation.valid) {
        throw new Error(validation.message);
      }

      const result = await this.db.run(
        'UPDATE EMPLOYEES SET STATUS = ?, UPDATED_AT = CURRENT_TIMESTAMP WHERE EMP_ID = ?',
        [newStatus, empId]
      );

      if (result.changes === 0) {
        throw new Error('Employee not found');
      }

      await this.db.run(
        'INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES) VALUES (?, ?, ?, ?, ?, ?)',
        ['EMPLOYEES', 'STATUS_UPDATE', empId, 'SYSTEM', new Date(), `Status changed to ${newStatus}`]
      );

      return { success: true, changes: result.changes };
    } catch (error) {
      throw new Error(`Failed to update employee status: ${error.message}`);
    }
  }

  // =============================================================================
  // PAYROLL PROCESSES
  // =============================================================================

  async processPayroll(periodId, empId = null) {
    try {
      // Validate payroll period
      const validation = await this.validator.validatePayrollPeriod(periodId);
      if (!validation.valid) {
        throw new Error(validation.message);
      }

      // Update period status to processing
      await this.db.run(
        'UPDATE PAYROLL_PERIODS SET STATUS = ? WHERE PERIOD_ID = ?',
        ['PROCESSING', periodId]
      );

      // Determine which employees to process
      let employees;
      if (empId) {
        employees = await this.db.all('SELECT EMP_ID, SALARY_GRADE FROM EMPLOYEES WHERE EMP_ID = ? AND STATUS = ?', [empId, 'ACTIVE']);
      } else {
        employees = await this.db.all('SELECT EMP_ID, SALARY_GRADE FROM EMPLOYEES WHERE STATUS = ?', ['ACTIVE']);
      }

      if (employees.length === 0) {
        throw new Error('No active employees found for payroll processing');
      }

      let processedCount = 0;

      for (const emp of employees) {
        // Calculate salary components using business rules
        const basicSalary = 5000.00; // In production, fetch from salary grade table
        const salaryComponents = this.rules.calculateSalaryComponents(basicSalary);

        // Calculate bonus (if any)
        const reviews = await this.db.all(
          'SELECT RATING FROM PERFORMANCE_REVIEWS WHERE EMP_ID = ? ORDER BY REVIEW_DATE DESC LIMIT 1',
          [emp.EMP_ID]
        );
        
        let bonus = 0;
        if (reviews.length > 0 && this.rules.isEligibleForBonus(emp.EMP_ID, reviews[0].RATING)) {
          bonus = basicSalary * 0.10; // 10% bonus for high performers
        }

        // Insert payroll record
        await this.db.run(
          `INSERT INTO PAYROLL_RECORDS (EMP_ID, PERIOD_ID, BASIC_SALARY, ALLOWANCES, BONUSES, DEDUCTIONS, TAX, NET_PAY, STATUS)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            emp.EMP_ID,
            periodId,
            salaryComponents.basicSalary,
            salaryComponents.allowances,
            Math.round(bonus * 100) / 100,
            salaryComponents.deductions,
            salaryComponents.tax,
            salaryComponents.netPay + Math.round(bonus * 100) / 100,
            'PROCESSED'
          ]
        );

        processedCount++;
      }

      // Update period status to completed
      await this.db.run(
        'UPDATE PAYROLL_PERIODS SET STATUS = ? WHERE PERIOD_ID = ?',
        ['COMPLETED', periodId]
      );

      return {
        success: true,
        processedCount,
        periodId
      };
    } catch (error) {
      // Rollback: mark period as failed
      await this.db.run(
        'UPDATE PAYROLL_PERIODS SET STATUS = ? WHERE PERIOD_ID = ?',
        ['FAILED', periodId]
      );
      throw new Error(`Payroll processing failed: ${error.message}`);
    }
  }

  async approvePayroll(periodId) {
    try {
      // Validate period exists and is in PROCESSED status
      const period = await this.db.get('SELECT * FROM PAYROLL_PERIODS WHERE PERIOD_ID = ?', [periodId]);
      if (!period) {
        throw new Error('Payroll period not found');
      }
      if (period.STATUS !== 'PROCESSED') {
        throw new Error('Payroll must be in PROCESSED status to approve');
      }

      // Update all records to APPROVED
      await this.db.run(
        'UPDATE PAYROLL_RECORDS SET STATUS = ? WHERE PERIOD_ID = ?',
        ['APPROVED', periodId]
      );

      // Update period status
      await this.db.run(
        'UPDATE PAYROLL_PERIODS SET STATUS = ? WHERE PERIOD_ID = ?',
        ['APPROVED', periodId]
      );

      await this.db.run(
        'INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES) VALUES (?, ?, ?, ?, ?, ?)',
        ['PAYROLL', 'APPROVE', periodId.toString(), 'SYSTEM', new Date(), 'Payroll approved']
      );

      return { success: true, message: 'Payroll approved successfully' };
    } catch (error) {
      throw new Error(`Failed to approve payroll: ${error.message}`);
    }
  }

  // =============================================================================
  // LEAVE MANAGEMENT PROCESSES
  // =============================================================================

  async submitLeaveRequest(leaveData) {
    try {
      // Validate employee exists
      const emp = await this.db.get('SELECT * FROM EMPLOYEES WHERE EMP_ID = ? AND STATUS = ?', [leaveData.empId, 'ACTIVE']);
      if (!emp) {
        throw new Error('Employee not found or not active');
      }

      // Validate dates
      const startDate = new Date(leaveData.startDate);
      const endDate = new Date(leaveData.endDate);
      
      if (endDate < startDate) {
        throw new Error('End date cannot be before start date');
      }

      // Check leave balance (only for annual leave, sick leave, etc.)
      if (['ANNUAL', 'CASUAL', 'SICK'].includes(leaveData.leaveType.toUpperCase())) {
        const balanceValidation = await this.validator.validateLeaveBalance(leaveData.empId, leaveData.startDate, leaveData.endDate);
        if (!balanceValidation.valid) {
          throw new Error(balanceValidation.message);
        }
      }

      // Determine approval level
      const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
      const approvalLevel = this.rules.getLeaveApprovalLevel(leaveData.leaveType, days);

      // Insert leave request
      const result = await this.db.run(
        `INSERT INTO LEAVE_REQUESTS (EMP_ID, LEAVE_TYPE, START_DATE, END_DATE, REASON, STATUS, APPROVAL_LEVEL)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          leaveData.empId,
          leaveData.leaveType,
          leaveData.startDate,
          leaveData.endDate,
          leaveData.reason || null,
          'PENDING',
          approvalLevel
        ]
      );

      // Log the submission
      await this.db.run(
        'INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES) VALUES (?, ?, ?, ?, ?, ?)',
        ['LEAVE_REQUESTS', 'SUBMIT', result.lastID.toString(), leaveData.empId, new Date(), 
          `Leave request submitted: ${leaveData.leaveType} from ${leaveData.startDate} to ${leaveData.endDate}`]
      );

      return {
        success: true,
        leaveId: result.lastID,
        approvalLevel
      };
    } catch (error) {
      throw new Error(`Failed to submit leave request: ${error.message}`);
    }
  }

  async approveLeaveRequest(leaveId, approvedBy, comments = null) {
    try {
      const leave = await this.db.get('SELECT * FROM LEAVE_REQUESTS WHERE LEAVE_ID = ?', [leaveId]);
      if (!leave) {
        throw new Error('Leave request not found');
      }
      if (leave.STATUS !== 'PENDING') {
        throw new Error('Leave request is not in pending status');
      }

      // Validate transition
      if (!this.rules.canTransitionTo('PENDING', 'APPROVED')) {
        throw new Error('Invalid status transition');
      }

      // Update leave status
      await this.db.run(
        'UPDATE LEAVE_REQUESTS SET STATUS = ?, APPROVED_BY = ?, APPROVED_DATE = ?, APPROVER_COMMENTS = ? WHERE LEAVE_ID = ?',
        ['APPROVED', approvedBy, new Date(), comments, leaveId]
      );

      // Deduct leave balance (simplified)
      const startDate = new Date(leave.START_DATE);
      const endDate = new Date(leave.END_DATE);
      const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
      const year = startDate.getFullYear();

      await this.db.run(
        'UPDATE LEAVE_BALANCES SET BALANCE = BALANCE - ?, USED_DAYS = USED_DAYS + ? WHERE EMP_ID = ? AND YEAR = ?',
        [days, days, leave.EMP_ID, year]
      );

      await this.db.run(
        'INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES) VALUES (?, ?, ?, ?, ?, ?)',
        ['LEAVE_REQUESTS', 'APPROVE', leaveId.toString(), approvedBy, new Date(), 'Leave request approved']
      );

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to approve leave request: ${error.message}`);
    }
  }

  async rejectLeaveRequest(leaveId, rejectedBy, reason) {
    try {
      const leave = await this.db.get('SELECT * FROM LEAVE_REQUESTS WHERE LEAVE_ID = ?', [leaveId]);
      if (!leave) {
        throw new Error('Leave request not found');
      }
      if (leave.STATUS !== 'PENDING') {
        throw new Error('Leave request is not in pending status');
      }

      // Validate transition
      if (!this.rules.canTransitionTo('PENDING', 'REJECTED')) {
        throw new Error('Invalid status transition');
      }

      await this.db.run(
        'UPDATE LEAVE_REQUESTS SET STATUS = ?, REFUSED_BY = ?, REFUSED_DATE = ?, REJECTION_REASON = ? WHERE LEAVE_ID = ?',
        ['REJECTED', rejectedBy, new Date(), reason, leaveId]
      );

      await this.db.run(
        'INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES) VALUES (?, ?, ?, ?, ?, ?)',
        ['LEAVE_REQUESTS', 'REJECT', leaveId.toString(), rejectedBy, new Date(), `Leave request rejected: ${reason}`]
      );

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to reject leave request: ${error.message}`);
    }
  }

  // =============================================================================
  // ATTENDANCE PROCESSES
  // =============================================================================

  async markAttendance(attendanceData) {
    try {
      // Validate date
      const dateValidation = this.validator.validateAttendanceDate(attendanceData.date);
      if (!dateValidation.valid) {
        throw new Error(dateValidation.message);
      }

      // Check if attendance already marked
      const existing = await this.db.get(
        'SELECT * FROM ATTENDANCE WHERE EMP_ID = ? AND ATTENDANCE_DATE = ?',
        [attendanceData.empId, attendanceData.date]
      );
      
      if (existing) {
        throw new Error('Attendance already marked for this date');
      }

      // Calculate status based on clock in/out times
      let status = 'PRESENT';
      if (attendanceData.checkIn && attendanceData.checkOut) {
        status = this.rules.calculateAttendanceStatus(attendanceData.checkIn, attendanceData.checkOut);
      }

      const result = await this.db.run(
        `INSERT INTO ATTENDANCE (EMP_ID, ATTENDANCE_DATE, CHECK_IN, CHECK_OUT, STATUS, REMARKS)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          attendanceData.empId,
          attendanceData.date,
          attendanceData.checkIn || null,
          attendanceData.checkOut || null,
          status,
          attendanceData.remarks || null
        ]
      );

      return {
        success: true,
        attendanceId: result.lastID,
        status
      };
    } catch (error) {
      throw new Error(`Failed to mark attendance: ${error.message}`);
    }
  }

  // =============================================================================
  // PERFORMANCE REVIEW PROCESSES
  // =============================================================================

  async createPerformanceReview(reviewData) {
    try {
      // Validate rating
      const ratingValidation = this.validator.validateRating(reviewData.rating);
      if (!ratingValidation.valid) {
        throw new Error(ratingValidation.message);
      }

      // Validate employee exists
      const emp = await this.db.get('SELECT * FROM EMPLOYEES WHERE EMP_ID = ?', [reviewData.empId]);
      if (!emp) {
        throw new Error('Employee not found');
      }

      const result = await this.db.run(
        `INSERT INTO PERFORMANCE_REVIEWS (EMP_ID, REVIEW_PERIOD, RATING, COMMENTS, REVIEWED_BY, REVIEW_DATE)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          reviewData.empId,
          reviewData.reviewPeriod,
          reviewData.rating,
          reviewData.comments || null,
          reviewData.reviewedBy,
          reviewData.reviewDate
        ]
      );

      // Update audit log
      await this.db.run(
        'INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES) VALUES (?, ?, ?, ?, ?, ?)',
        ['PERFORMANCE_REVIEWS', 'CREATE', result.lastID.toString(), reviewData.reviewedBy, new Date(), 
          `Performance review created for ${reviewData.empId}`]
      );

      return { success: true, reviewId: result.lastID };
    } catch (error) {
      throw new Error(`Failed to create performance review: ${error.message}`);
    }
  }

  // =============================================================================
  // REGULATORY REPORTING PROCESSES
  // =============================================================================

  async generateRegulatoryReport(reportType, reportPeriod) {
    try {
      if (!this.rules.validateRegulatoryReport(reportType)) {
        throw new Error(`Invalid report type: ${reportType}`);
      }

      // Check if report already exists for the period
      const existing = await this.db.get(
        'SELECT * FROM REGULATORY_REPORTS WHERE REPORT_TYPE = ? AND REPORT_PERIOD = ?',
        [reportType, reportPeriod]
      );
      
      if (existing) {
        throw new Error('Report already generated for this period');
      }

      // Generate report data based on type
      let reportData = [];
      switch (reportType) {
        case 'PF_DEDUCTION':
          reportData = await this.db.all(`
            SELECT e.EMP_ID, e.FIRST_NAME, e.LAST_NAME, pr.BASIC_SALARY, 
                   pr.DEDUCTIONS as PF_AMOUNT
            FROM EMPLOYEES e
            JOIN PAYROLL_RECORDS pr ON e.EMP_ID = pr.EMP_ID
            JOIN PAYROLL_PERIODS pp ON pr.PERIOD_ID = pp.PERIOD_ID
            WHERE pp.PERIOD_START = ? AND pr.STATUS = 'APPROVED'
          `, [reportPeriod]);
          break;
        default:
          throw new Error('Report generation not implemented for this type');
      }

      // Save report record
      const result = await this.db.run(
        `INSERT INTO REGULATORY_REPORTS (REPORT_TYPE, REPORT_PERIOD, GENERATED_DATE, FILE_PATH, STATUS)
         VALUES (?, ?, CURRENT_TIMESTAMP, ?, ?)`,
        [reportType, reportPeriod, `/reports/${reportType}_${reportPeriod}.csv`, 'GENERATED']
      );

      return {
        success: true,
        reportId: result.lastID,
        recordCount: reportData.length,
        reportType,
        reportPeriod
      };
    } catch (error) {
      throw new Error(`Failed to generate report: ${error.message}`);
    }
  }
}

module.exports = BusinessProcesses;