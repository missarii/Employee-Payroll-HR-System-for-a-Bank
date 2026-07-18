/**
 * Business Logic Layer - Rules
 * PeopleSoft PeopleCode equivalent for business rules
 */

class BusinessRules {
  constructor(db) {
    this.db = db;
  }

  // Salary calculation rules
  calculateSalaryComponents(basicSalary) {
    const allowances = basicSalary * 0.15;  // 15% allowances (HRA, TA, etc.)
    const deductions = basicSalary * 0.12;  // 12% deductions (PF, insurance)
    const grossSalary = basicSalary + allowances;
    const tax = this.calculateTax(grossSalary);
    const netPay = grossSalary - deductions - tax;
    
    return {
      basicSalary,
      allowances: Math.round(allowances * 100) / 100,
      deductions: Math.round(deductions * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      netPay: Math.round(netPay * 100) / 100,
      grossSalary: Math.round(grossSalary * 100) / 100
    };
  }

  calculateTax(grossIncome) {
    // Progressive tax calculation (banking regulations)
    let tax = 0;
    
    if (grossIncome <= 5000) {
      tax = grossIncome * 0.10;
    } else if (grossIncome <= 10000) {
      tax = 500 + (grossIncome - 5000) * 0.15;
    } else if (grossIncome <= 20000) {
      tax = 1250 + (grossIncome - 10000) * 0.20;
    } else {
      tax = 3250 + (grossIncome - 20000) * 0.25;
    }
    
    return Math.round(tax * 100) / 100;
  }

  // Leave approval rules
  getLeaveApprovalLevel(leaveType, days) {
    if (days <= 2) return 'SUPERVISOR';
    if (days <= 5) return 'HR_MANAGER';
    return 'DIRECTOR';
  }

  isLeaveTypeEligible(empId, leaveType) {
    // In a real system, this would check employee contract, tenure, etc.
    return true;
  }

  // Employee promotion rules
  async isEligibleForPromotion(empId) {
    const emp = await this.db.get(
      'SELECT HIRE_DATE, SALARY_GRADE FROM EMPLOYEES WHERE EMP_ID = ?',
      [empId]
    );
    
    if (!emp) return false;
    
    const hireDate = new Date(emp.HIRE_DATE);
    const today = new Date();
    const yearsOfService = (today - hireDate) / (1000 * 60 * 60 * 24 * 365.25);
    
    // Requires at least 2 years of service for promotion
    return yearsOfService >= 2;
  }

  // Attendance rules
  calculateAttendanceStatus(checkIn, checkOut) {
    const standardCheckIn = new Date();
    standardCheckIn.setHours(9, 0, 0, 0); // 9:00 AM
    
    const checkInTime = new Date(checkIn);
    
    if (checkInTime > standardCheckIn) {
      return 'LATE';
    }
    
    return 'PRESENT';
  }

  calculateOvertimeHours(checkIn, checkOut) {
    const standardCheckOut = new Date();
    standardCheckOut.setHours(18, 0, 0, 0); // 6:00 PM
    
    const checkOutTime = new Date(checkOut);
    
    if (checkOutTime > standardCheckOut) {
      const diffMs = checkOutTime - standardCheckOut;
      const diffHours = diffMs / (1000 * 60 * 60);
      return Math.round(diffHours * 100) / 100;
    }
    
    return 0;
  }

  // Performance review rules
  calculatePerformanceRating(reviews) {
    if (!reviews || reviews.length === 0) return 0;
    
    const total = reviews.reduce((sum, review) => sum + review.RATING, 0);
    return Math.round((total / reviews.length) * 100) / 100;
  }

  isEligibleForBonus(empId, rating) {
    return rating >= 4; // Minimum 4/5 rating required for bonus
  }

  // Banking compliance rules
  validateRegulatoryReport(reportType) {
    const requiredReports = [
      'PF_DEDUCTION',
      'TAX_DEDUCTION',
      'PROVIDENT_FUND',
      'LABOR_WELFARE'
    ];
    return requiredReports.includes(reportType);
  }

  getSalaryGradeForDesignation(jobTitle) {
    const gradeMap = {
      'CEO': 'L15',
      'CFO': 'L14',
      'Senior Manager': 'L10',
      'Manager': 'L8',
      'Team Lead': 'L7',
      'Senior Analyst': 'L6',
      'Analyst': 'L5',
      'Associate': 'L4',
      'Clerk': 'L3'
    };
    
    return gradeMap[jobTitle] || 'L1';
  }

  // Workflow state machine rules
  getWorkflowStatusTransitions(currentStatus) {
    const transitions = {
      'DRAFT': ['SUBMITTED', 'CANCELLED'],
      'SUBMITTED': ['APPROVED', 'REJECTED'],
      'APPROVED': ['COMPLETED', 'ON_HOLD'],
      'REJECTED': ['DRAFT'],
      'ON_HOLD': ['APPROVED', 'CANCELLED'],
      'COMPLETED': [],
      'CANCELLED': []
    };
    
    return transitions[currentStatus] || [];
  }

  canTransitionTo(currentStatus, newStatus) {
    const allowedTransitions = this.getWorkflowStatusTransitions(currentStatus);
    return allowedTransitions.includes(newStatus);
  }
}

module.exports = BusinessRules;