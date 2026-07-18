// ===== PeopleSoft HCM Database Simulation =====
// This module simulates Oracle Database data for Employee Payroll & HR System

const Database = (() => {
    // ===== Private State =====
    let currentMonth = 7;
    let currentYear = 2026;

    // ===== Users for Authentication =====
    const users = [
        { id: 'admin', password: 'password', role: 'admin', name: 'System Administrator' },
        { id: 'hr001', password: 'password', role: 'hr', name: 'Sarah Johnson', deptId: 'HR' },
        { id: 'mgr001', password: 'password', role: 'manager', name: 'Michael Chen', deptId: 'IT' },
        { id: 'mgr002', password: 'password', role: 'manager', name: 'Emily Rodriguez', deptId: 'FIN' },
        { id: 'mgr003', password: 'password', role: 'manager', name: 'David Kim', deptId: 'OPS' },
        { id: 'emp001', password: 'password', role: 'employee', name: 'John Doe', deptId: 'IT' },
        { id: 'emp002', password: 'password', role: 'employee', name: 'Jane Smith', deptId: 'FIN' },
        { id: 'emp003', password: 'password', role: 'employee', name: 'Robert Taylor', deptId: 'OPS' },
        { id: 'emp004', password: 'password', role: 'employee', name: 'Maria Garcia', deptId: 'IT' },
        { id: 'emp005', password: 'password', role: 'employee', name: 'James Wilson', deptId: 'HR' }
    ];

    // ===== Departments =====
    const departments = [
        { id: 'IT', name: 'Information Technology', headId: 'mgr001', budget: 2500000, location: 'Head Office, Tower A' },
        { id: 'FIN', name: 'Finance & Accounts', headId: 'mgr002', budget: 1800000, location: 'Head Office, Tower B' },
        { id: 'HR', name: 'Human Resources', headId: 'hr001', budget: 800000, location: 'Head Office, Floor 5' },
        { id: 'OPS', name: 'Operations', headId: 'mgr003', budget: 3200000, location: 'Branch Network Division' },
        { id: 'MKT', name: 'Marketing', headId: null, budget: 550000, location: 'Head Office, Floor 3' },
        { id: 'RISK', name: 'Risk Management', headId: null, budget: 900000, location: 'Head Office, Tower C' }
    ];

    // ===== Employees =====
    const employees = [
        {
            id: 'emp001', empId: 'EMP-2021-1847', firstName: 'John', lastName: 'Doe',
            email: 'john.doe@abcbank.com', phone: '+1-555-0101',
            dateOfBirth: '1988-04-15', gender: 'Male', maritalStatus: 'Married',
            departmentId: 'IT', designation: 'Senior Software Engineer', joinDate: '2021-03-01',
            employmentType: 'Full-time', baseSalary: 95000, bankAccount: '****4521',
            taxId: 'TAX-8847291', address: '123 Main St, Springfield',
            emergencyContact: 'Jane Doe - +1-555-0102',
            status: 'Active',
            leaveBalances: { annual: 18, sick: 8, casual: 5 }
        },
        {
            id: 'emp002', empId: 'EMP-2020-0923', firstName: 'Jane', lastName: 'Smith',
            email: 'jane.smith@abcbank.com', phone: '+1-555-0202',
            dateOfBirth: '1990-07-22', gender: 'Female', maritalStatus: 'Single',
            departmentId: 'FIN', designation: 'Financial Analyst', joinDate: '2020-06-15',
            employmentType: 'Full-time', baseSalary: 82000, bankAccount: '****7834',
            taxId: 'TAX-6612389', address: '456 Oak Ave, Riverdale',
            emergencyContact: 'John Smith - +1-555-0203',
            status: 'Active',
            leaveBalances: { annual: 15, sick: 10, casual: 7 }
        },
        {
            id: 'emp003', empId: 'EMP-2019-3451', firstName: 'Robert', lastName: 'Taylor',
            email: 'robert.taylor@abcbank.com', phone: '+1-555-0303',
            dateOfBirth: '1985-11-08', gender: 'Male', maritalStatus: 'Married',
            departmentId: 'OPS', designation: 'Operations Officer', joinDate: '2019-01-20',
            employmentType: 'Full-time', baseSalary: 78000, bankAccount: '****2156',
            taxId: 'TAX-9938472', address: '789 Pine Rd, Shelbyville',
            emergencyContact: 'Mary Taylor - +1-555-0304',
            status: 'Active',
            leaveBalances: { annual: 22, sick: 5, casual: 3 }
        },
        {
            id: 'emp004', empId: 'EMP-2022-0567', firstName: 'Maria', lastName: 'Garcia',
            email: 'maria.garcia@abcbank.com', phone: '+1-555-0404',
            dateOfBirth: '1992-02-14', gender: 'Female', maritalStatus: 'Married',
            departmentId: 'IT', designation: 'Junior Developer', joinDate: '2022-08-01',
            employmentType: 'Full-time', baseSalary: 68000, bankAccount: '****9043',
            taxId: 'TAX-1122334', address: '321 Elm St, Capital City',
            emergencyContact: 'Carlos Garcia - +1-555-0405',
            status: 'Active',
            leaveBalances: { annual: 12, sick: 12, casual: 8 }
        },
        {
            id: 'emp005', empId: 'EMP-2018-7823', firstName: 'James', lastName: 'Wilson',
            email: 'james.wilson@abcbank.com', phone: '+1-555-0505',
            dateOfBirth: '1983-09-30', gender: 'Male', maritalStatus: 'Divorced',
            departmentId: 'HR', designation: 'HR Business Partner', joinDate: '2018-05-10',
            employmentType: 'Full-time', baseSalary: 85000, bankAccount: '****6789',
            taxId: 'TAX-4455667', address: '654 Maple Dr, Ogdenville',
            emergencyContact: 'Lisa Wilson - +1-555-0506',
            status: 'Active',
            leaveBalances: { annual: 20, sick: 7, casual: 4 }
        },
        {
            id: 'emp006', empId: 'EMP-2020-1144', firstName: 'Patricia', lastName: 'Brown',
            email: 'patricia.brown@abcbank.com', phone: '+1-555-0606',
            dateOfBirth: '1987-12-05', gender: 'Female', maritalStatus: 'Married',
            departmentId: 'FIN', designation: 'Accountant', joinDate: '2020-04-01',
            employmentType: 'Full-time', baseSalary: 72000, bankAccount: '****3321',
            taxId: 'TAX-7788991', address: '987 Cedar Ln, North Haverbrook',
            emergencyContact: 'Mark Brown - +1-555-0607',
            status: 'Active',
            leaveBalances: { annual: 16, sick: 9, casual: 6 }
        },
        {
            id: 'emp007', empId: 'EMP-2021-2988', firstName: 'William', lastName: 'Davis',
            email: 'william.davis@abcbank.com', phone: '+1-555-0707',
            dateOfBirth: '1991-06-18', gender: 'Male', maritalStatus: 'Single',
            departmentId: 'OPS', designation: 'Branch Manager', joinDate: '2021-09-15',
            employmentType: 'Full-time', baseSalary: 88000, bankAccount: '****5567',
            taxId: 'TAX-2233445', address: '147 Birch Blvd, Brockway',
            emergencyContact: 'Anna Davis - +1-555-0708',
            status: 'Active',
            leaveBalances: { annual: 15, sick: 6, casual: 4 }
        },
        {
            id: 'emp008', empId: 'EMP-2023-0001', firstName: 'Susan', lastName: 'Miller',
            email: 'susan.miller@abcbank.com', phone: '+1-555-0808',
            dateOfBirth: '1994-03-25', gender: 'Female', maritalStatus: 'Single',
            departmentId: 'IT', designation: 'Business Analyst', joinDate: '2023-01-15',
            employmentType: 'Full-time', baseSalary: 75000, bankAccount: '****8890',
            taxId: 'TAX-6677889', address: '258 Spruce St, Springfield',
            emergencyContact: 'Tom Miller - +1-555-0809',
            status: 'Active',
            leaveBalances: { annual: 14, sick: 11, casual: 7 }
        },
        {
            id: 'emp009', empId: 'EMP-2017-4412', firstName: 'Thomas', lastName: 'Anderson',
            email: 'thomas.anderson@abcbank.com', phone: '+1-555-0909',
            dateOfBirth: '1980-08-12', gender: 'Male', maritalStatus: 'Married',
            departmentId: 'MKT', designation: 'Marketing Director', joinDate: '2017-03-01',
            employmentType: 'Full-time', baseSalary: 115000, bankAccount: '****2244',
            taxId: 'TAX-3344556', address: '369 Willow Way, Riverdale',
            emergencyContact: 'Linda Anderson - +1-555-0910',
            status: 'Active',
            leaveBalances: { annual: 25, sick: 4, casual: 2 }
        },
        {
            id: 'emp010', empId: 'EMP-2020-7788', firstName: 'Linda', lastName: 'Thompson',
            email: 'linda.thompson@abcbank.com', phone: '+1-555-1010',
            dateOfBirth: '1989-05-20', gender: 'Female', maritalStatus: 'Married',
            departmentId: 'RISK', designation: 'Risk Analyst', joinDate: '2020-11-20',
            employmentType: 'Full-time', baseSalary: 80000, bankAccount: '****6677',
            taxId: 'TAX-8899001', address: '741 Cherry Cir, Shelbyville',
            emergencyContact: 'Kevin Thompson - +1-555-1011',
            status: 'Active',
            leaveBalances: { annual: 17, sick: 8, casual: 5 }
        }
    ];

    // ===== Attendance Records (Current Month) =====
    const attendance = generateAttendance();

    function generateAttendance() {
        const records = [];
        const today = new Date();
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        
        employees.forEach(emp => {
            for (let day = 1; day <= daysInMonth; day++) {
                const date = new Date(today.getFullYear(), today.getMonth(), day);
                if (date > today) return;
                
                const dayOfWeek = date.getDay();
                if (dayOfWeek === 0 || dayOfWeek === 6) return;
                
                const rand = Math.random();
                let status, checkIn, checkOut, hours;
                
                if (rand < 0.05) {
                    status = 'Absent';
                    checkIn = '-';
                    checkOut = '-';
                    hours = 0;
                } else if (rand < 0.10) {
                    status = 'Late';
                    checkIn = '09:30';
                    checkOut = '18:00';
                    hours = 7.5;
                } else if (rand < 0.15) {
                    status = 'Half-day';
                    checkIn = '09:00';
                    checkOut = '13:00';
                    hours = 3.5;
                } else if (rand < 0.20) {
                    status = 'Overtime';
                    checkIn = '08:45';
                    checkOut = '19:30';
                    hours = 10.5;
                } else {
                    status = 'Present';
                    checkIn = '08:45';
                    checkOut = '17:30';
                    hours = 8.5;
                }
                
                records.push({
                    employeeId: emp.id,
                    date: date.toISOString().split('T')[0],
                    status,
                    checkIn,
                    checkOut,
                    hours
                });
            }
        });
        
        return records;
    }

    // ===== Leave Requests =====
    const leaveRequests = [
        { id: 1, employeeId: 'emp001', type: 'Annual', startDate: '2026-07-15', endDate: '2026-07-18',
          days: 4, reason: 'Family vacation to visit grandparents', status: 'Approved', managerComment: 'Approved. Project deadline is met.',
          appliedDate: '2026-07-05' },
        { id: 2, employeeId: 'emp002', type: 'Sick', startDate: '2026-07-22', endDate: '2026-07-23',
          days: 2, reason: 'Not feeling well - doctor appointment', status: 'Pending', managerComment: '',
          appliedDate: '2026-07-21' },
        { id: 3, employeeId: 'emp003', type: 'Annual', startDate: '2026-08-01', endDate: '2026-08-05',
          days: 5, reason: 'Annual leave for anniversary celebrations', status: 'Pending', managerComment: '',
          appliedDate: '2026-07-18' },
        { id: 4, employeeId: 'emp004', type: 'Casual', startDate: '2026-07-10', endDate: '2026-07-10',
          days: 1, reason: 'Personal work at home', status: 'Approved', managerComment: 'Approved.',
          appliedDate: '2026-07-08' },
        { id: 5, employeeId: 'emp005', type: 'Annual', startDate: '2026-09-01', endDate: '2026-09-10',
          days: 10, reason: 'Extended vacation', status: 'Rejected', managerComment: 'Team has critical project during that period.',
          appliedDate: '2026-07-10' },
        { id: 6, employeeId: 'emp001', type: 'Sick', startDate: '2026-06-20', endDate: '2026-06-21',
          days: 2, reason: 'Viral fever', status: 'Approved', managerComment: 'Get well soon.',
          appliedDate: '2026-06-20' },
        { id: 7, employeeId: 'emp006', type: 'Annual', startDate: '2026-07-28', endDate: '2026-07-31',
          days: 4, reason: 'Summer holiday', status: 'Pending', managerComment: '',
          appliedDate: '2026-07-15' },
        { id: 8, employeeId: 'emp007', type: 'Sick', startDate: '2026-07-08', endDate: '2026-07-08',
          days: 1, reason: 'Health checkup', status: 'Approved', managerComment: 'Approved.',
          appliedDate: '2026-07-07' }
    ];

    // ===== Payroll Records =====
    const payrollRecords = generatePayroll();

    function generatePayroll() {
        const records = [];
        employees.forEach(emp => {
            const baseSalary = emp.baseSalary;
            const grossSalary = calculateGrossSalary(baseSalary);
            const deductions = calculateDeductions(baseSalary, emp.employmentType);
            const netSalary = grossSalary - deductions.total;
            
            records.push({
                employeeId: emp.id,
                month: currentMonth,
                year: currentYear,
                period: '2026-07-01 to 2026-07-31',
                
                // Earnings
                basicSalary: baseSalary,
                hra: Math.round(baseSalary * 0.40),
                specialAllowance: Math.round(baseSalary * 0.15),
                transportAllowance: 3000,
                medicalAllowance: 2000,
                overtime: Math.floor(Math.random() * 5000),
                grossSalary: grossSalary,
                
                // Deductions
                epfEmployee: Math.round(baseSalary * 0.12),
                epfEmployer: Math.round(baseSalary * 0.12),
                etfEmployer: Math.round(baseSalary * 0.03),
                payeTax: calculatePAYE(grossSalary),
                healthInsurance: 1500,
                loanDeduction: Math.floor(Math.random() * 8000),
                totalDeductions: deductions.total,
                
                // Net
                netSalary: netSalary
            });
        });
        
        return records;
    }

    function calculateGrossSalary(basic) {
        return basic + Math.round(basic * 0.40) + Math.round(basic * 0.15) + 3000 + 2000;
    }

    function calculatePAYE(gross) {
        // Sri Lankan PAYE Tax Slabs (simulated)
        if (gross <= 150000) return 0;
        if (gross <= 300000) return Math.round((gross - 150000) * 0.06);
        if (gross <= 600000) return Math.round(9000 + (gross - 300000) * 0.12);
        if (gross <= 900000) return Math.round(45000 + (gross - 600000) * 0.18);
        return Math.round(99000 + (gross - 900000) * 0.24);
    }

    function calculateDeductions(basic, type) {
        const epf = Math.round(basic * 0.12);
        const etf = Math.round(basic * 0.03);
        const monthlyGross = calculateGrossSalary(basic);
        const paye = calculatePAYE(monthlyGross);
        
        return {
            epf,
            etf,
            paye,
            healthIns: 1500,
            loan: Math.floor(Math.random() * 8000),
            total: epf + etf + paye + 1500 + (Math.floor(Math.random() * 8000))
        };
    }

    // ===== Performance Reviews =====
    const performanceReviews = [
        { id: 1, employeeId: 'emp001', reviewPeriod: 'Q2 2026', rating: 4.5,
          goals: 'Complete migration to microservices architecture', status: 'Completed',
          comments: 'Excellent technical leadership', reviewerId: 'mgr001' },
        { id: 2, employeeId: 'emp002', reviewPeriod: 'Q2 2026', rating: 4.2,
          goals: 'Improve financial reporting accuracy', status: 'Completed',
          comments: 'Good analytical skills', reviewerId: 'mgr002' },
        { id: 3, employeeId: 'emp003', reviewPeriod: 'Q2 2026', rating: 4.0,
          goals: 'Streamline branch operations', status: 'In Progress',
          comments: 'Consistent performer', reviewerId: 'mgr003' },
        { id: 4, employeeId: 'emp004', reviewPeriod: 'Q2 2026', rating: 3.8,
          goals: 'Learn new technologies', status: 'In Progress',
          comments: 'Shows great potential', reviewerId: 'mgr001' },
        { id: 5, employeeId: 'emp005', reviewPeriod: 'Q2 2026', rating: 4.7,
          goals: 'Implement HR automation', status: 'Completed',
          comments: 'Outstanding contribution to HR digitization', reviewerId: 'hr001' }
    ];

    // ===== Job Transfer History =====
    const transfers = [
        { id: 1, employeeId: 'emp001', fromDeptId: 'IT', toDeptId: 'IT', fromDesignation: 'Software Engineer',
          toDesignation: 'Senior Software Engineer', effectiveDate: '2024-01-01', reason: 'Promotion', status: 'Completed' },
        { id: 2, employeeId: 'emp003', fromDeptId: 'OPS', toDeptId: 'OPS', fromDesignation: 'Operations Officer',
          toDesignation: 'Senior Operations Officer', effectiveDate: '2023-07-01', reason: 'Promotion', status: 'Completed' },
        { id: 3, employeeId: 'emp006', fromDeptId: 'FIN', toDeptId: 'FIN', fromDesignation: 'Junior Accountant',
          toDesignation: 'Accountant', effectiveDate: '2022-01-01', reason: 'Promotion', status: 'Completed' }
    ];

    // ===== Public API =====
    return {
        // Authentication
        authenticate(userId, password) {
            const user = users.find(u => u.id === userId && u.password === password);
            if (user) {
                const emp = employees.find(e => e.id === userId);
                return { success: true, user: { ...user }, employee: emp || null };
            }
            return { success: false, message: 'Invalid credentials' };
        },

        getDepartments() { return [...departments]; },
        getUsers() { return [...users]; },
        getEmployees() { return [...employees]; },
        getEmployee(id) { return employees.find(e => e.id === id); },
        getDepartment(id) { return departments.find(d => d.id === id); },

        getAttendance(empId, month) {
            if (!empId) return attendance.filter(r => {
                const d = new Date(r.date);
                return d.getMonth() === month && d.getFullYear() === currentYear;
            });
            return attendance.filter(r => r.employeeId === empId && new Date(r.date).getMonth() === month);
        },

        getLeaveRequests(empId) {
            if (!empId) return [...leaveRequests];
            return leaveRequests.filter(l => l.employeeId === empId);
        },

        addLeaveRequest(request) {
            const newRequest = {
                ...request,
                id: leaveRequests.length + 1,
                status: 'Pending',
                appliedDate: new Date().toISOString().split('T')[0]
            };
            leaveRequests.push(newRequest);
            return newRequest;
        },

        updateLeaveStatus(id, status, comment) {
            const req = leaveRequests.find(l => l.id === id);
            if (req) {
                req.status = status;
                req.managerComment = comment;
                
                // Update leave balance if approved
                if (status === 'Approved') {
                    const emp = employees.find(e => e.id === req.employeeId);
                    if (emp && emp.leaveBalances) {
                        const typeMap = { 'Annual': 'annual', 'Sick': 'sick', 'Casual': 'casual' };
                        const balanceKey = typeMap[req.type];
                        if (balanceKey && emp.leaveBalances[balanceKey] !== undefined) {
                            emp.leaveBalances[balanceKey] = Math.max(0, emp.leaveBalances[balanceKey] - req.days);
                        }
                    }
                }
            }
            return req;
        },

        getPayroll(empId, month, year) {
            const m = month || currentMonth;
            const y = year || currentYear;
            if (!empId) return payrollRecords.filter(p => p.month === m && p.year === y);
            return payrollRecords.filter(p => p.employeeId === empId && p.month === m && p.year === y);
        },

        getPerformanceReviews(empId) {
            if (!empId) return [...performanceReviews];
            return performanceReviews.filter(r => r.employeeId === empId);
        },

        getTeamMembers(managerId) {
            const manager = employees.find(e => e.id === managerId);
            if (!manager) return [];
            return employees.filter(e => e.departmentId === manager.departmentId && e.id !== managerId);
        },

        getTransfers(empId) {
            if (!empId) return [...transfers];
            return transfers.filter(t => t.employeeId === empId);
        },

        getStats() {
            const activeEmployees = employees.filter(e => e.status === 'Active').length;
            const pendingLeaves = leaveRequests.filter(l => l.status === 'Pending').length;
            const totalPayroll = payrollRecords.reduce((sum, p) => sum + p.netSalary, 0);
            const avgAttendance = calculateAvgAttendance();
            
            return {
                totalEmployees: activeEmployees,
                pendingLeaves,
                totalPayroll,
                avgAttendance,
                departments: departments.length,
                newJoiners: employees.filter(e => {
                    const join = new Date(e.joinDate);
                    const sixMonthsAgo = new Date();
                    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
                    return join >= sixMonthsAgo;
                }).length
            };
        },

        getTeamStats(managerId) {
            const team = this.getTeamMembers(managerId);
            return {
                teamSize: team.length,
                avgPerformance: (performanceReviews
                    .filter(r => team.some(t => t.id === r.employeeId))
                    .reduce((s, r) => s + r.rating, 0) / Math.max(1, team.length)).toFixed(1),
                pendingTeamLeaves: leaveRequests.filter(l => team.some(t => t.id === l.employeeId) && l.status === 'Pending').length,
                teamPresentToday: team.filter(t => {
                    const today = new Date().toISOString().split('T')[0];
                    return attendance.some(a => a.employeeId === t.id && a.date === today && a.status === 'Present');
                }).length
            };
        },

        getSettings() {
            return {
                companyName: 'ABC Bank',
                payeThreshold1: 150000,
                payeThreshold2: 300000,
                payeThreshold3: 600000,
                epfRate: 12,
                etfRate: 3,
                overtimeRate: 1.5,
                workingHours: { start: '08:30', end: '17:00' },
                currency: 'LKR',
                payrollMonth: currentMonth,
                payrollYear: currentYear
            };
        },

        processPayroll() {
            return `Payroll processed successfully for ${currentMonth}/${currentYear}. ${employees.length} employees processed. Total disbursed: LRS ${formatCurrency(payrollRecords.reduce((s, p) => s + p.netSalary, 0))}`;
        }
    };

    function formatCurrency(amount) {
        return amount.toLocaleString('en-US');
    }

    function calculateAvgAttendance() {
        const present = attendance.filter(a => a.status === 'Present' || a.status === 'Overtime').length;
        return ((present / attendance.length) * 100).toFixed(1);
    }
})();