// ===== PeopleSoft HCM Application Logic =====

const App = (() => {
    let currentUser = null;
    let currentPage = 'dashboard';

    // ===== Initialize =====
    function init() {
        setupEventListeners();
        checkSession();
    }

    function setupEventListeners() {
        document.getElementById('login-form').addEventListener('submit', handleLogin);
        document.getElementById('logout-btn').addEventListener('click', handleLogout);
    }

    function handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        const result = Database.authenticate(username, password);
        if (result.success) {
            currentUser = result.user;
            sessionStorage.setItem('psft_user', JSON.stringify(currentUser));
            showMainApp();
        } else {
            alert('Invalid username or password');
        }
    }

    function handleLogout() {
        currentUser = null;
        sessionStorage.removeItem('psft_user');
        showLoginScreen();
    }

    function checkSession() {
        const saved = sessionStorage.getItem('psft_user');
        if (saved) {
            currentUser = JSON.parse(saved);
            showMainApp();
        }
    }

    function showLoginScreen() {
        document.getElementById('login-screen').classList.add('active');
        document.getElementById('main-app').classList.remove('active');
    }

    function showMainApp() {
        document.getElementById('login-screen').classList.remove('active');
        document.getElementById('main-app').classList.add('active');
        updateUserInfo();
        buildNavigation();
        navigateTo('dashboard');
    }

    function updateUserInfo() {
        if (!currentUser) return;
        document.getElementById('user-name').textContent = currentUser.name;
        document.getElementById('user-role').textContent = currentUser.role.toUpperCase();
        const avatar = currentUser.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        document.getElementById('user-avatar').textContent = avatar;
        document.getElementById('last-update').textContent = `Last login: ${new Date().toLocaleString()}`;
    }

    // ===== Navigation =====
    function buildNavigation() {
        const nav = document.getElementById('sidebar-nav');
        const role = currentUser.role;

        let items = [];

        if (role === 'admin' || role === 'hr') {
            items.push({ section: 'General', links: [
                { id: 'dashboard', icon: '📊', label: 'Dashboard' },
                { id: 'employees', icon: '👥', label: 'Employees' },
                { id: 'departments', icon: '🏢', label: 'Departments' }
            ]});
        }

        if (role === 'employee' || role === 'manager' || role === 'hr' || role === 'admin') {
            items.push({ section: 'My Records', links: [
                { id: 'profile', icon: '👤', label: 'My Profile' },
                { id: 'leave', icon: '🏖️', label: 'Leave Management' },
                { id: 'attendance', icon: '⏰', label: 'Attendance' },
                { id: 'payroll', icon: '💰', label: 'Payroll' },
                { id: 'performance', icon: '📈', label: 'Performance' }
            ]});
        }

        if (role === 'manager' || role === 'hr' || role === 'admin') {
            items.push({ section: 'Management', links: [
                { id: 'team', icon: '👔', label: 'My Team' },
                { id: 'approvals', icon: '✅', label: 'Leave Approvals' }
            ]});
        }

        if (role === 'hr' || role === 'admin') {
            items.push({ section: 'Administration', links: [
                { id: 'payroll-run', icon: '🏦', label: 'Process Payroll' },
                { id: 'reports', icon: '📑', label: 'Reports' },
                { id: 'transfers', icon: '💼', label: 'Transfers' }
            ]});
        }

        if (role === 'admin') {
            items.push({ section: 'System', links: [
                { id: 'settings', icon: '⚙️', label: 'Settings' }
            ]});
        }

        nav.innerHTML = items.map(section => `
            <div class="nav-section">
                <div class="nav-section-title">${section.section}</div>
                ${section.links.map(link => `
                    <div class="nav-item" data-page="${link.id}" onclick="App.navigateTo('${link.id}')">
                        <span class="nav-icon">${link.icon}</span>
                        <span class="nav-label">${link.label}</span>
                    </div>
                `).join('')}
            </div>
        `).join('');
    }

    function navigateTo(page) {
        currentPage = page;
        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.toggle('active', el.dataset.page === page);
        });

        const titles = {
            dashboard: 'Dashboard',
            employees: 'Employee Directory',
            departments: 'Departments',
            profile: 'My Profile',
            leave: 'Leave Management',
            attendance: 'Attendance Records',
            payroll: 'My Payroll',
            performance: 'Performance Reviews',
            team: 'My Team',
            approvals: 'Leave Approvals',
            'payroll-run': 'Process Payroll',
            reports: 'HR Reports',
            transfers: 'Job Transfers',
            settings: 'System Settings'
        };

        document.getElementById('page-title').textContent = titles[page] || page;
        renderPage(page);
    }

    // ===== Page Rendering =====
    function renderPage(page) {
        const container = document.getElementById('content-body');
        const renderers = {
            dashboard: renderDashboard,
            employees: renderEmployees,
            departments: renderDepartments,
            profile: renderProfile,
            leave: renderLeave,
            attendance: renderAttendance,
            payroll: renderPayroll,
            performance: renderPerformance,
            team: renderTeam,
            approvals: renderApprovals,
            'payroll-run': renderPayrollRun,
            reports: renderReports,
            transfers: renderTransfers,
            settings: renderSettings
        };

        const renderer = renderers[page];
        if (renderer) {
            container.innerHTML = renderer();
            attachPageListeners(page);
        }
    }

    // ===== Dashboard =====
    function renderDashboard() {
        const stats = currentUser.role === 'manager' ? Database.getTeamStats(currentUser.id) : Database.getStats();
        const globalStats = Database.getStats();

        return `
            <div class="grid grid-4">
                ${renderDashboardCards([
                    { icon: '👥', label: 'Total Employees', value: globalStats.totalEmployees, color: '#2980b9', bg: '#d6eaf8' },
                    { icon: '🏖️', label: 'Pending Leaves', value: globalStats.pendingLeaves, color: '#d68910', bg: '#fdebd0' },
                    { icon: '💰', label: 'Total Payroll', value: 'LRS ' + globalStats.totalPayroll.toLocaleString(), color: '#1e8449', bg: '#d5f5e3' },
                    { icon: '📈', label: 'Attendance', value: globalStats.avgAttendance + '%', color: '#8e44ad', bg: '#e8daef' }
                ])}
            </div>

            <div class="grid grid-2 mt-2">
                <div class="card">
                    <div class="card-title">💡 Quick Actions</div>
                    <div style="display:flex; flex-direction:column; gap:10px;">
                        <button class="btn-primary" onclick="App.navigateTo('leave')">Apply for Leave</button>
                        ${(currentUser.role === 'hr' || currentUser.role === 'admin') ? 
                            `<button class="btn-secondary" onclick="App.navigateTo('approvals')">Review Leave Requests</button>` : ''}
                        ${(currentUser.role === 'hr' || currentUser.role === 'admin') ? 
                            `<button class="btn-success" onclick="App.navigateTo('payroll-run')">Run Monthly Payroll</button>` : ''}
                        <button class="btn-secondary" onclick="App.navigateTo('profile')">View My Profile</button>
                    </div>
                </div>

                <div class="card">
                    <div class="card-title">📋 Recent Activity</div>
                    <div style="max-height: 200px; overflow-y: auto;">
                        ${Database.getLeaveRequests().slice(-5).reverse().map(l => {
                            const emp = Database.getEmployee(l.employeeId);
                            return `<div style="padding:8px 0; border-bottom:1px solid #eee; display:flex; justify-content:space-between;">
                                <span>${emp ? emp.firstName + ' ' + emp.lastName : 'Unknown'}</span>
                                <span class="badge badge-${l.status === 'Approved' ? 'success' : l.status === 'Rejected' ? 'danger' : 'warning'}">${l.status}</span>
                            </div>`;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    function renderDashboardCards(items) {
        return items.map(item => `
            <div class="stats-card">
                <div class="stats-icon" style="background-color: ${item.bg}; color: ${item.color};">
                    ${item.icon}
                </div>
                <div class="stats-info">
                    <h3>${item.value}</h3>
                    <p>${item.label}</p>
                </div>
            </div>
        `).join('');
    }

    // ===== Employees =====
    function renderEmployees() {
        const emps = Database.getEmployees();
        return `
            <div class="table-container">
                <div class="table-header">
                    <h3>Employee Directory</h3>
                    <span>${emps.length} employees</span>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Emp ID</th>
                            <th>Name</th>
                            <th>Designation</th>
                            <th>Department</th>
                            <th>Join Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${emps.map(emp => {
                            const dept = Database.getDepartment(emp.departmentId);
                            return `<tr>
                                <td>${emp.empId}</td>
                                <td><strong>${emp.firstName} ${emp.lastName}</strong></td>
                                <td>${emp.designation}</td>
                                <td>${dept ? dept.name : emp.departmentId}</td>
                                <td>${new Date(emp.joinDate).toLocaleDateString()}</td>
                                <td><span class="badge badge-success">${emp.status}</span></td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // ===== Departments =====
    function renderDepartments() {
        const depts = Database.getDepartments();
        return `
            <div class="grid grid-2">
                ${depts.map(dept => {
                    const head = Database.getEmployee(dept.headId);
                    const empCount = Database.getEmployees().filter(e => e.departmentId === dept.id).length;
                    return `
                        <div class="card">
                            <div class="card-title">🏢 ${dept.name}</div>
                            <div class="detail-grid">
                                <div class="detail-item"><label>Department ID</label><span>${dept.id}</span></div>
                                <div class="detail-item"><label>Employees</label><span>${empCount}</span></div>
                                <div class="detail-item"><label>Budget</label><span>LRS ${dept.budget.toLocaleString()}</span></div>
                                <div class="detail-item"><label>Head of Dept</label><span>${head ? head.firstName + ' ' + head.lastName : 'Vacant'}</span></div>
                                <div class="detail-item" style="grid-column: span 2;"><label>Location</label><span>${dept.location}</span></div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    // ===== Profile =====
    function renderProfile() {
        const empId = currentUser.role === 'employee' ? currentUser.id : currentUser.id;
        const emp = Database.getEmployee(empId) || currentUser;
        if (!emp) return '<p>Employee not found</p>';

        const dept = Database.getDepartment(emp.departmentId);
        return `
            <div class="card">
                <div class="profile-header">
                    <div class="profile-avatar">${emp.firstName[0]}${emp.lastName[0]}</div>
                    <div class="profile-info">
                        <h2>${emp.firstName} ${emp.lastName}</h2>
                        <p>${emp.designation} | ${dept ? dept.name : emp.departmentId}</p>
                        <p>${emp.email} | ${emp.phone}</p>
                        <div class="profile-stats">
                            <div class="profile-stat">
                                <div class="profile-stat-value">${emp.employmentType}</div>
                                <div class="profile-stat-label">Employment Type</div>
                            </div>
                            <div class="profile-stat">
                                <div class="profile-stat-value">${new Date(emp.joinDate).getFullYear()}</div>
                                <div class="profile-stat-label">Joined</div>
                            </div>
                            <div class="profile-stat">
                                <div class="profile-stat-value">${emp.status}</div>
                                <div class="profile-stat-label">Status</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="grid grid-2">
                <div class="card">
                    <div class="card-title">📋 Personal Information</div>
                    <div class="detail-grid">
                        <div class="detail-item"><label>Employee ID</label><span>${emp.empId}</span></div>
                        <div class="detail-item"><label>Gender</label><span>${emp.gender}</span></div>
                        <div class="detail-item"><label>Date of Birth</label><span>${new Date(emp.dateOfBirth).toLocaleDateString()}</span></div>
                        <div class="detail-item"><label>Marital Status</label><span>${emp.maritalStatus}</span></div>
                        <div class="detail-item" style="grid-column: span 2;"><label>Address</label><span>${emp.address}</span></div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-title">💳 Employment Details</div>
                    <div class="detail-grid">
                        <div class="detail-item"><label>Bank Account</label><span>${emp.bankAccount}</span></div>
                        <div class="detail-item"><label>Tax ID</label><span>${emp.taxId}</span></div>
                        <div class="detail-item"><label>Base Salary</label><span>LRS ${emp.baseSalary.toLocaleString()}</span></div>
                        <div class="detail-item"><label>Emergency Contact</label><span>${emp.emergencyContact}</span></div>
                    </div>
                </div>
            </div>

            <div class="card mt-2">
                <div class="card-title">🏖️ Leave Balances</div>
                <div class="grid grid-3">
                    ${emp.leaveBalances ? `
                        <div class="stats-card">
                            <div class="stats-icon" style="background-color: #d6eaf8; color: #2980b9;">🏝️</div>
                            <div class="stats-info"><h3>${emp.leaveBalances.annual}</h3><p>Annual Leave</p></div>
                        </div>
                        <div class="stats-card">
                            <div class="stats-icon" style="background-color: #fadbd8; color: #c0392b;">🏥</div>
                            <div class="stats-info"><h3>${emp.leaveBalances.sick}</h3><p>Sick Leave</p></div>
                        </div>
                        <div class="stats-card">
                            <div class="stats-icon" style="background-color: #d5f5e3; color: #1e8449;">☕</div>
                            <div class="stats-info"><h3>${emp.leaveBalances.casual}</h3><p>Casual Leave</p></div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    // ===== Leave Management =====
    function renderLeave() {
        const empId = currentUser.role === 'employee' ? currentUser.id : null;
        const leaves = Database.getLeaveRequests(empId);
        const emp = Database.getEmployee(currentUser.id);

        return `
            <div class="grid grid-2">
                <div class="card">
                    <div class="card-title">📝 Apply for Leave</div>
                    <form id="leave-form">
                        <div class="form-row">
                            <div class="form-group">
                                <label>Leave Type</label>
                                <select id="leave-type" required>
                                    <option value="">Select type</option>
                                    <option value="Annual">Annual Leave</option>
                                    <option value="Sick">Sick Leave</option>
                                    <option value="Casual">Casual Leave</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Days</label>
                                <input type="number" id="leave-days" min="1" max="30" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Start Date</label>
                                <input type="date" id="leave-start" required>
                            </div>
                            <div class="form-group">
                                <label>End Date</label>
                                <input type="date" id="leave-end" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Reason</label>
                            <textarea id="leave-reason" required placeholder="Please provide reason for leave"></textarea>
                        </div>
                        <div class="form-actions">
                            <button type="submit" class="btn-primary">Submit Application</button>
                        </div>
                    </form>
                </div>

                <div class="card">
                    <div class="card-title">📊 Leave Summary</div>
                    <div class="detail-grid">
                        <div class="detail-item"><label>Annual Leave</label><span>${emp ? emp.leaveBalances.annual : 0} days</span></div>
                        <div class="detail-item"><label>Sick Leave</label><span>${emp ? emp.leaveBalances.sick : 0} days</span></div>
                        <div class="detail-item"><label>Casual Leave</label><span>${emp ? emp.leaveBalances.casual : 0} days</span></div>
                        <div class="detail-item"><label>Total Requests</label><span>${leaves.length}</span></div>
                    </div>
                </div>
            </div>

            <div class="table-container mt-2">
                <div class="table-header">
                    <h3>Leave History</h3>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>From</th>
                            <th>To</th>
                            <th>Days</th>
                            <th>Applied Date</th>
                            <th>Status</th>
                            <th>Manager Comment</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${leaves.reverse().map(l => `
                            <tr>
                                <td><strong>${l.type}</strong></td>
                                <td>${new Date(l.startDate).toLocaleDateString()}</td>
                                <td>${new Date(l.endDate).toLocaleDateString()}</td>
                                <td>${l.days}</td>
                                <td>${new Date(l.appliedDate).toLocaleDateString()}</td>
                                <td><span class="badge badge-${l.status === 'Approved' ? 'success' : l.status === 'Rejected' ? 'danger' : 'warning'}">${l.status}</span></td>
                                <td>${l.managerComment || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    function attachPageListeners(page) {
        if (page === 'leave') {
            const form = document.getElementById('leave-form');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const type = document.getElementById('leave-type').value;
                    const days = parseInt(document.getElementById('leave-days').value);
                    const startDate = document.getElementById('leave-start').value;
                    const endDate = document.getElementById('leave-end').value;
                    const reason = document.getElementById('leave-reason').value;

                    Database.addLeaveRequest({
                        employeeId: currentUser.id,
                        type,
                        days,
                        startDate,
                        endDate,
                        reason
                    });

                    alert('Leave application submitted successfully!');
                    form.reset();
                    navigateTo('leave');
                });
            }
        }
    }

    // ===== Attendance =====
    function renderAttendance() {
        const empId = currentUser.id;
        const month = new Date().getMonth();
        const records = Database.getAttendance(empId, month);

        const present = records.filter(r => r.status === 'Present').length;
        const absent = records.filter(r => r.status === 'Absent').length;
        const late = records.filter(r => r.status === 'Late').length;
        const overtime = records.filter(r => r.status === 'Overtime').length;

        return `
            <div class="grid grid-4">
                ${renderDashboardCards([
                    { icon: '✅', label: 'Present Days', value: present, color: '#1e8449', bg: '#d5f5e3' },
                    { icon: '❌', label: 'Absent Days', value: absent, color: '#c0392b', bg: '#fadbd8' },
                    { icon: '⏰', label: 'Late Arrivals', value: late, color: '#d68910', bg: '#fdebd0' },
                    { icon: '🔥', label: 'Overtime Days', value: overtime, color: '#8e44ad', bg: '#e8daef' }
                ])}
            </div>

            <div class="table-container mt-2">
                <div class="table-header">
                    <h3>Attendance Records - ${new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Check In</th>
                            <th>Check Out</th>
                            <th>Hours</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${records.slice().reverse().slice(0, 20).map(r => `
                            <tr>
                                <td>${new Date(r.date).toLocaleDateString()}</td>
                                <td><span class="badge badge-${r.status === 'Present' ? 'success' : r.status === 'Absent' ? 'danger' : r.status === 'Late' ? 'warning' : 'info'}">${r.status}</span></td>
                                <td>${r.checkIn}</td>
                                <td>${r.checkOut}</td>
                                <td>${r.hours}h</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // ===== Payroll =====
    function renderPayroll() {
        const empId = currentUser.id;
        const payroll = Database.getPayroll(empId, new Date().getMonth(), 2026)[0];

        if (!payroll) return '<p>No payroll data available</p>';

        return `
            <div class="payroll-summary">
                <h3>Payslip - July 2026</h3>
                <div class="gross-net">
                    <div class="gross-net-item">
                        <h4>Gross Salary</h4>
                        <p>LRS ${payroll.grossSalary.toLocaleString()}</p>
                    </div>
                    <div class="gross-net-item">
                        <h4>Net Salary</h4>
                        <p>LRS ${payroll.netSalary.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            <div class="grid grid-2">
                <div class="card">
                    <div class="card-title">💵 Earnings</div>
                    <div class="detail-grid">
                        <div class="detail-item"><label>Basic Salary</label><span>LRS ${payroll.basicSalary.toLocaleString()}</span></div>
                        <div class="detail-item"><label>HRA (40%)</label><span>LRS ${payroll.hra.toLocaleString()}</span></div>
                        <div class="detail-item"><label>Special Allowance</label><span>LRS ${payroll.specialAllowance.toLocaleString()}</span></div>
                        <div class="detail-item"><label>Transport Allowance</label><span>LRS ${payroll.transportAllowance.toLocaleString()}</span></div>
                        <div class="detail-item"><label>Medical Allowance</label><span>LRS ${payroll.medicalAllowance.toLocaleString()}</span></div>
                        <div class="detail-item"><label>Overtime</label><span>LRS ${payroll.overtime.toLocaleString()}</span></div>
                        <div class="detail-item"><label>Gross Salary</label><span style="font-weight:bold;">LRS ${payroll.grossSalary.toLocaleString()}</span></div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-title">💸 Deductions</div>
                    <div class="detail-grid">
                        <div class="detail-item"><label>EPF (Employee 12%)</label><span>LRS ${payroll.epfEmployee.toLocaleString()}</span></div>
                        <div class="detail-item"><label>PAYE Tax</label><span>LRS ${payroll.payeTax.toLocaleString()}</span></div>
                        <div class="detail-item"><label>Health Insurance</label><span>LRS ${payroll.healthInsurance.toLocaleString()}</span></div>
                        <div class="detail-item"><label>Loan Deduction</label><span>LRS ${payroll.loanDeduction.toLocaleString()}</span></div>
                        <div class="detail-item"><label>Total Deductions</label><span style="font-weight:bold; color: var(--danger-color);">LRS ${payroll.totalDeductions.toLocaleString()}</span></div>
                        <div class="detail-item"><label>Net Salary</label><span style="font-weight:bold; color: var(--success-color);">LRS ${payroll.netSalary.toLocaleString()}</span></div>
                    </div>
                </div>
            </div>

            <div class="card mt-2">
                <div class="card-title">🏦 Employer Contributions</div>
                <div class="detail-grid">
                    <div class="detail-item"><label>EPF Employer (12%)</label><span>LRS ${payroll.epfEmployer.toLocaleString()}</span></div>
                    <div class="detail-item"><label>ETF Employer (3%)</label><span>LRS ${payroll.etfEmployer.toLocaleString()}</span></div>
                </div>
            </div>
        `;
    }

    // ===== Performance =====
    function renderPerformance() {
        const reviews = Database.getPerformanceReviews(currentUser.id === 'hr001' ? null : currentUser.id);
        const allReviews = Database.getPerformanceReviews();

        const reviewsToShow = currentUser.role === 'hr' || currentUser.role === 'admin' ? allReviews : reviews;

        return `
            <div class="card">
                <div class="card-title">📈 Performance Reviews</div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Review Period</th>
                            <th>Rating</th>
                            <th>Status</th>
                            <th>Comments</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${reviewsToShow.map(r => {
                            const emp = Database.getEmployee(r.employeeId);
                            const ratingPercent = (r.rating / 5) * 100;
                            return `
                                <tr>
                                    <td><strong>${emp ? emp.firstName + ' ' + emp.lastName : 'Unknown'}</strong></td>
                                    <td>${r.reviewPeriod}</td>
                                    <td>
                                        <div class="chart-bar" style="margin:0; min-width:150px;">
                                            <div class="chart-bar-track" style="flex:1;">
                                                <div class="chart-bar-fill" style="width:${ratingPercent}%; background-color: ${r.rating >= 4 ? 'var(--success-color)' : r.rating >= 3 ? 'var(--warning-color)' : 'var(--danger-color)'};"></div>
                                            </div>
                                            <span class="chart-bar-value">${r.rating}/5</span>
                                        </div>
                                    </td>
                                    <td><span class="badge badge-${r.status === 'Completed' ? 'success' : 'warning'}">${r.status}</span></td>
                                    <td>${r.comments}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // ===== Team (Manager View) =====
    function renderTeam() {
        if (currentUser.role !== 'manager') {
            return '<p>Access denied. Manager role required.</p>';
        }

        const team = Database.getTeamMembers(currentUser.id);
        const stats = Database.getTeamStats(currentUser.id);

        return `
            <div class="grid grid-3">
                ${renderDashboardCards([
                    { icon: '👥', label: 'Team Size', value: stats.teamSize, color: '#2980b9', bg: '#d6eaf8' },
                    { icon: '⭐', label: 'Avg Performance', value: stats.avgPerformance + '/5', color: '#d4a017', bg: '#fdebd0' },
                    { icon: '⏳', label: 'Pending Leaves', value: stats.pendingTeamLeaves, color: '#d68910', bg: '#f5e8e8' }
                ])}
            </div>

            <div class="table-container mt-2">
                <div class="table-header">
                    <h3>Team Members - ${Database.getDepartment(Database.getEmployee(currentUser.id).departmentId).name}</h3>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Designation</th>
                            <th>Email</th>
                            <th>Join Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${team.map(member => {
                            const review = Database.getPerformanceReviews(member.id)[0];
                            return `
                                <tr>
                                    <td><strong>${member.firstName} ${member.lastName}</strong><br><small>${member.empId}</small></td>
                                    <td>${member.designation}</td>
                                    <td>${member.email}</td>
                                    <td>${new Date(member.joinDate).toLocaleDateString()}</td>
                                    <td>
                                        <span class="badge badge-success">${member.status}</span>
                                        ${review ? `<br><small>⭐ ${review.rating}/5</small>` : ''}
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // ===== Approvals =====
    function renderApprovals() {
        const pendingLeaves = Database.getLeaveRequests().filter(l => l.status === 'Pending');
        const allLeaves = Database.getLeaveRequests();

        if (currentUser.role === 'manager') {
            const team = Database.getTeamMembers(currentUser.id);
            const teamLeaves = allLeaves.filter(l => team.some(t => t.id === l.employeeId));

            return renderApprovalTable('Team Leave Requests', teamLeaves);
        }

        return renderApprovalTable('All Pending Leave Requests', allLeaves);
    }

    function renderApprovalTable(title, leaves) {
        return `
            <div class="table-container">
                <div class="table-header">
                    <h3>${title}</h3>
                    <span>${leaves.filter(l => l.status === 'Pending').length} pending</span>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Type</th>
                            <th>From</th>
                            <th>To</th>
                            <th>Days</th>
                            <th>Reason</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${leaves.map(l => {
                            const emp = Database.getEmployee(l.employeeId);
                            return `
                                <tr>
                                    <td><strong>${emp ? emp.firstName + ' ' + emp.lastName : l.employeeId}</strong></td>
                                    <td>${l.type}</td>
                                    <td>${new Date(l.startDate).toLocaleDateString()}</td>
                                    <td>${new Date(l.endDate).toLocaleDateString()}</td>
                                    <td>${l.days}</td>
                                    <td>${l.reason}</td>
                                    <td><span class="badge badge-${l.status === 'Approved' ? 'success' : l.status === 'Rejected' ? 'danger' : 'warning'}">${l.status}</span></td>
                                    <td>
                                        ${l.status === 'Pending' ? `
                                            <button class="btn-success" style="padding:6px 12px; margin-right:5px; font-size:0.85rem;" onclick="App.approveLeave(${l.id})">Approve</button>
                                            <button class="btn-danger" style="padding:6px 12px; font-size:0.85rem;" onclick="App.rejectLeave(${l.id})">Reject</button>
                                        ` : '<span class="text-light">-</span>'}
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    function approveLeave(id) {
        Database.updateLeaveStatus(id, 'Approved', 'Approved by ' + currentUser.name);
        alert('Leave approved successfully!');
        navigateTo('approvals');
    }

    function rejectLeave(id) {
        const comment = prompt('Enter rejection reason (optional):');
        Database.updateLeaveStatus(id, 'Rejected', comment || 'Not approved');
        alert('Leave rejected');
        navigateTo('approvals');
    }

    // ===== Payroll Run =====
    function renderPayrollRun() {
        const payroll = Database.getPayroll();
        const totalGross = payroll.reduce((s, p) => s + p.grossSalary, 0);
        const totalNet = payroll.reduce((s, p) => s + p.netSalary, 0);
        const totalDeductions = payroll.reduce((s, p) => s + p.totalDeductions, 0);
        const totalEPF = payroll.reduce((s, p) => s + p.epfEmployee + p.epfEmployer, 0);
        const totalTax = payroll.reduce((s, p) => s + p.payeTax, 0);

        return `
            <div class="card">
                <div class="card-title">🏦 Payroll Processing - July 2026</div>
                <div class="grid grid-4">
                    ${renderDashboardCards([
                        { icon: '👥', label: 'Employees', value: payroll.length, color: '#2980b9', bg: '#d6eaf8' },
                        { icon: '💰', label: 'Total Gross', value: 'LRS ' + totalGross.toLocaleString(), color: '#1e8449', bg: '#d5f5e3' },
                        { icon: '💸', label: 'Net Disbursed', value: 'LRS ' + totalNet.toLocaleString(), color: '#27ae60', bg: '#d5f5e3' },
                        { icon: '📊', label: 'Total Deductions', value: 'LRS ' + totalDeductions.toLocaleString(), color: '#c0392b', bg: '#fadbd8' }
                    ])}
                </div>
                <div class="mt-2" style="text-align: center; padding: 20px;">
                    <button class="btn-primary" style="font-size: 1.1rem; padding: 15px 40px;" onclick="App.processPayroll()">
                        ▶️ Process Payroll & Transfer to Bank
                    </button>
                </div>
            </div>

            <div class="table-container mt-2">
                <div class="table-header">
                    <h3>Payroll Summary</h3>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Basic</th>
                            <th>Gross</th>
                            <th>EPF</th>
                            <th>Tax</th>
                            <th>Deductions</th>
                            <th>Net</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${payroll.map(p => {
                            const emp = Database.getEmployee(p.employeeId);
                            return `
                                <tr>
                                    <td><strong>${emp ? emp.firstName + ' ' + emp.lastName : p.employeeId}</strong></td>
                                    <td>LRS ${p.basicSalary.toLocaleString()}</td>
                                    <td>LRS ${p.grossSalary.toLocaleString()}</td>
                                    <td>LRS ${p.epfEmployee.toLocaleString()}</td>
                                    <td>LRS ${p.payeTax.toLocaleString()}</td>
                                    <td>LRS ${p.totalDeductions.toLocaleString()}</td>
                                    <td><strong>LRS ${p.netSalary.toLocaleString()}</strong></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    function processPayroll() {
        const result = Database.processPayroll();
        alert(result);
    }

    // ===== Reports =====
    function renderReports() {
        const employees = Database.getEmployees();
        const payroll = Database.getPayroll();
        const departments = Database.getDepartments();

        return `
            <div class="grid grid-2">
                <div class="card">
                    <div class="card-title">👥 Headcount by Department</div>
                    ${departments.map(dept => {
                        const count = employees.filter(e => e.departmentId === dept.id).length;
                        const percent = (count / employees.length) * 100;
                        return `
                            <div class="chart-bar">
                                <label>${dept.name}</label>
                                <div class="chart-bar-track">
                                    <div class="chart-bar-fill" style="width:${percent}%"></div>
                                </div>
                                <span class="chart-bar-value">${count}</span>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div class="card">
                    <div class="card-title">💰 Payroll Distribution</div>
                    ${departments.slice(0, 5).map(dept => {
                        const deptPayroll = payroll
                            .filter(p => {
                                const emp = Database.getEmployee(p.employeeId);
                                return emp && emp.departmentId === dept.id;
                            })
                            .reduce((s, p) => s + p.netSalary, 0);
                        const maxPayroll = Math.max(...departments.map(d => payroll
                            .filter(p => Database.getEmployee(p.employeeId).departmentId === d.id)
                            .reduce((s, p) => s + p.netSalary, 0)));
                        const percent = (deptPayroll / maxPayroll) * 100;

                        return `
                            <div class="chart-bar">
                                <label>${dept.name}</label>
                                <div class="chart-bar-track">
                                    <div class="chart-bar-fill" style="width:${percent}%; background-color: var(--success-color);"></div>
                                </div>
                                <span class="chart-bar-value">LRS ${(deptPayroll / 1000).toFixed(0)}k</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <div class="table-container mt-2">
                <div class="table-header">
                    <h3>EPF & ETF Contributions</h3>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Basic Salary</th>
                            <th>EPF (Employee 12%)</th>
                            <th>EPF (Employer 12%)</th>
                            <th>ETF (Employer 3%)</th>
                            <th>Total Contribution</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${payroll.slice(0, 8).map(p => {
                            const emp = Database.getEmployee(p.employeeId);
                            return `
                                <tr>
                                    <td><strong>${emp ? emp.firstName + ' ' + emp.lastName : 'Unknown'}</strong></td>
                                    <td>LRS ${p.basicSalary.toLocaleString()}</td>
                                    <td>LRS ${p.epfEmployee.toLocaleString()}</td>
                                    <td>LRS ${p.epfEmployer.toLocaleString()}</td>
                                    <td>LRS ${p.etfEmployer.toLocaleString()}</td>
                                    <td><strong>LRS ${(p.epfEmployee + p.epfEmployer + p.etfEmployer).toLocaleString()}</strong></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // ===== Transfers =====
    function renderTransfers() {
        const transfers = Database.getTransfers();
        const empId = currentUser.role === 'employee' ? currentUser.id : null;
        const relevant = empId ? transfers.filter(t => t.employeeId === empId) : transfers;

        return `
            <div class="table-container">
                <div class="table-header">
                    <h3>Job Transfer History</h3>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>From Dept</th>
                            <th>To Dept</th>
                            <th>From Designation</th>
                            <th>To Designation</th>
                            <th>Effective Date</th>
                            <th>Reason</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${relevant.map(t => {
                            const emp = Database.getEmployee(t.employeeId);
                            const fromDept = Database.getDepartment(t.fromDeptId);
                            const toDept = Database.getDepartment(t.toDeptId);
                            return `
                                <tr>
                                    <td><strong>${emp ? emp.firstName + ' ' + emp.lastName : t.employeeId}</strong></td>
                                    <td>${fromDept ? fromDept.name : t.fromDeptId}</td>
                                    <td>${toDept ? toDept.name : t.toDeptId}</td>
                                    <td>${t.fromDesignation}</td>
                                    <td>${t.toDesignation}</td>
                                    <td>${new Date(t.effectiveDate).toLocaleDateString()}</td>
                                    <td>${t.reason}</td>
                                    <td><span class="badge badge-success">${t.status}</span></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // ===== Settings =====
    function renderSettings() {
        const settings = Database.getSettings();
        return `
            <div class="card">
                <div class="card-title">⚙️ System Configuration</div>
                <div class="detail-grid">
                    <div class="detail-item"><label>Company</label><span>${settings.companyName}</span></div>
                    <div class="detail-item"><label>Currency</label><span>${settings.currency}</span></div>
                    <div class="detail-item"><label>PAYE Threshold 1</label><span>LRS ${settings.payeThreshold1.toLocaleString()}</span></div>
                    <div class="detail-item"><label>PAYE Threshold 2</label><span>LRS ${settings.payeThreshold2.toLocaleString()}</span></div>
                    <div class="detail-item"><label>PAYE Threshold 3</label><span>LRS ${settings.payeThreshold3.toLocaleString()}</span></div>
                    <div class="detail-item"><label>EPF Rate</label><span>${settings.epfRate}%</span></div>
                    <div class="detail-item"><label>ETF Rate</label><span>${settings.etfRate}%</span></div>
                    <div class="detail-item"><label>Current Payroll Month</label><span>${settings.payrollMonth}/${settings.payrollYear}</span></div>
                    <div class="detail-item"><label>Working Hours</label><span>${settings.workingHours.start} - ${settings.workingHours.end}</span></div>
                    <div class="detail-item"><label>Overtime Rate</label><span>x${settings.overtimeRate}</span></div>
                </div>
            </div>
        `;
    }

    // ===== Public Interface =====
    return {
        init,
        navigateTo,
        approveLeave,
        rejectLeave,
        processPayroll
    };
})();

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', App.init);