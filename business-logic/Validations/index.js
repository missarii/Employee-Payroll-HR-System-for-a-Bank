/**
 * Business Logic Layer - Validations
 * PeopleSoft PeopleCode equivalent for validation rules
 */

class Validator {
  constructor(db) {
    this.db = db;
  }

  // Employee validations
  validateEmployeeEmail(email) {
    if (!email) return { valid: false, message: 'Email is required' };
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(email)) {
      return { valid: false, message: 'Invalid email format' };
    }
    return { valid: true };
  }

  async isDuplicateEmail(email, excludeEmpId = null) {
    let sql = 'SELECT COUNT(*) as count FROM EMPLOYEES WHERE EMAIL = ?';
    const params = [email];
    
    if (excludeEmpId) {
      sql += ' AND EMP_ID != ?';
      params.push(excludeEmpId);
    }
    
    const result = await this.db.get(sql, params);
    return result.count > 0;
  }

  async isDuplicateEmpId(empId) {
    const result = await this.db.get('SELECT COUNT(*) as count FROM EMPLOYEES WHERE EMP_ID = ?', [empId]);
    return result.count > 0;
  }

  // Payroll validations
  async validatePayrollPeriod(periodId) {
    const period = await this.db.get('SELECT * FROM PAYROLL_PERIODS WHERE PERIOD_ID = ?', [periodId]);
    if (!period) {
      return { valid: false, message: 'Payroll period not found' };
    }
    if (period.STATUS === 'PROCESSING') {
      return { valid: false, message: 'Payroll is currently being processed' };
    }
    if (period.STATUS === 'COMPLETED') {
      return { valid: false, message: 'Payroll already processed for this period' };
    }
    return { valid: true, period };
  }

  async hasActiveEmployees() {
    const result = await this.db.get('SELECT COUNT(*) as count FROM EMPLOYEES WHERE STATUS = ?', ['ACTIVE']);
    return result.count > 0;
  }

  // Leave validations
  async validateLeaveBalance(empId, startDate, endDate) {
    const daysRequested = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24) + 1;
    
    // Get leave balance (simplified - assumes 20 days annual leave)
    const year = new Date(startDate).getFullYear();
    const balance = await this.db.get(
      'SELECT BALANCE FROM LEAVE_BALANCES WHERE EMP_ID = ? AND YEAR = ?',
      [empId, year]
    );
    
    const availableBalance = balance ? balance.BALANCE : 20; // Default 20 days
    
    if (daysRequested > availableBalance) {
      return { 
        valid: false, 
        message: `Insufficient leave balance. Requested: ${daysRequested} days, Available: ${availableBalance} days` 
      };
    }
    
    return { valid: true, daysRequested, availableBalance };
  }

  // Attendance validations
  validateAttendanceDate(date) {
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate > today) {
      return { valid: false, message: 'Cannot mark attendance for future dates' };
    }
    
    return { valid: true };
  }

  // Banking account validations
  validateBankAccount(accountNumber, ifscCode) {
    if (!accountNumber || accountNumber.length < 9) {
      return { valid: false, message: 'Invalid account number' };
    }
    if (!ifscCode || ifscCode.length !== 11) {
      return { valid: false, message: 'Invalid IFSC code (must be 11 characters)' };
    }
    return { valid: true };
  }

  // Performance review validations
  validateRating(rating) {
    const numRating = parseInt(rating);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return { valid: false, message: 'Rating must be between 1 and 5' };
    }
    return { valid: true };
  }

  // Employee status validations
  validateEmployeeStatus(status) {
    const validStatuses = ['ACTIVE', 'INACTIVE', 'TERMINATED', 'ON_LEAVE'];
    if (!validStatuses.includes(status)) {
      return { valid: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` };
    }
    return { valid: true };
  }
}

module.exports = Validator;