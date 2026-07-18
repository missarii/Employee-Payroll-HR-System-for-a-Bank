# Oracle PeopleSoft HCM - Employee Payroll & HR System for ABC Bank

A comprehensive simulation of an enterprise-grade Human Capital Management (HCM) system built to demonstrate how a PeopleSoft Developer would implement employee payroll and HR processes for a major banking institution.

---

## 🎯 Purpose

This project serves a dual purpose:
1. **Working Prototype**: A fully functional HR & Payroll system demonstrating PeopleSoft HCM concepts
2. **Learning Roadmap**: A comprehensive guide for becoming a PeopleSoft Developer

---

## 🏦 Project Overview

This application simulates **Oracle PeopleSoft HCM** functionality for **ABC Bank**, managing HR and payroll operations for 10 employees across 6 departments. It replicates real-world banking workflows including leave management, payroll processing with EPF/ETF calculations, attendance tracking, and performance evaluations.

---

## 🚀 Quick Start

### Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| **Employee** | `emp001` | `password` |
| **Manager** | `mgr001` | `password` |
| **HR** | `hr001` | `password` |
| **Admin** | `admin` | `password` |

### How to Run

1. **Clone or download** the project folder
2. **Open** `index.html` in any modern web browser
3. **Login** with any demo credential above

**No build process or server required** - It's a static HTML/CSS/JS application.

---

## ✨ Features Implemented

### 🔐 Authentication & Authorization
- Role-based login system (Employee, Manager, HR, Admin)
- Session management with persistent login
- Secure credential validation

### 👥 Employee Management (HR Module)
- Complete employee directory with 10+ sample records
- Personal and employment details
- Department-based organization
- Emergency contact and tax information
- Leave balance tracking (Annual, Sick, Casual)

### 🏖️ Leave Management
- Multi-type leave applications (Annual, Sick, Casual)
- Manager approval workflow
- Leave balance auto-update on approval
- Leave history with status tracking
- Manager comments on approvals/rejections

### ⏰ Attendance Tracking (Time & Labor)
- Daily attendance records with status (Present, Absent, Late, Half-day, Overtime)
- Check-in/Check-out timestamps
- Working hours calculation
- Monthly attendance summary with statistics

### 💰 Payroll Processing (Payroll for North America)
- Detailed payslip generation with earnings breakdown
  - Basic Salary, HRA (40%), Special Allowance
  - Transport & Medical Allowances
  - Overtime compensation
- Comprehensive deductions:
  - **EPF (Employee Provident Fund) - 12%**
  - **PAYE Tax** (progressive tax slabs)
  - Health Insurance
  - Loan deductions
- Employer contributions:
  - **EPF (Employer) - 12%**
  - **ETF (Employer) - 3%**
- Net salary calculation with gross-to-net summary
- Batch payroll processing simulation

### 📈 Performance Management
- Quarterly performance reviews
- 5-star rating system with visual progress bars
- Goal tracking and manager comments
- Performance history by employee

### 👔 Manager Dashboard
- Team member overview
- Team performance averages
- Pending leave approvals for team
- Team attendance tracking

### 📊 HR Reports & Analytics (BI Publisher)
- Headcount by department (visual bar charts)
- Payroll distribution analysis
- EPF & ETF contribution reports
- Attendance statistics

### 💼 Job Transfers & Promotions
- Transfer history tracking
- Designation change records
- Department transfer logging
- Effective date management

### ⚙️ System Administration
- System configuration settings
- PAYE tax threshold management
- EPF/ETF rate configuration
- Working hours definition

---

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup and structure (simulates PeopleSoft Pages/Fluid UI)
- **CSS3** - Styling with CSS Grid, Flexbox, custom properties (simulates PeopleSoft Branding)
- **Vanilla JavaScript (ES6+)** - Application logic, DOM manipulation (simulates PeopleCode)

### Backend (Simulated)
- **JavaScript Module Pattern** - Database abstraction layer (simulates Application Engine)
- **Oracle PeopleSoft HCM Concepts**:
  - PeopleCode-like business logic
  - Application Engine-style batch processing
  - Integration Broker patterns

### Database (Simulated)
- **In-memory JavaScript objects** simulating Oracle Database
- SQL-like data access patterns
- Relational data models for:
  - Employees, Departments, Users
  - Attendance, Leave Requests
  - Payroll Records, Performance Reviews
  - Job Transfers

### Architecture Patterns
- **Model-View-Controller (MVC)** pattern
- **Module Pattern** for encapsulation
- **Repository Pattern** for data access
- **Session-based Authentication**

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Presentation Layer                   │
│                  (HTML/CSS - index.html, styles.css)        │
│              (Simulates PeopleSoft Fluid UI)                │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Application Layer                       │
│                    (app.js - Main Controller)                │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Navigation Engine    │  Page Renderers (13 pages)  │    │
│  │  Event Handlers       │  Business Logic Orchestrator│    │
│  └─────────────────────────────────────────────────────┘    │
│              (Simulates PeopleCode + Application Engine)     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                       Data Access Layer                       │
│                    (data.js - Database Module)               │
│  ┌──────────────┬──────────────┬──────────────┬──────────┐  │
│  │  Employees   │  Attendance  │  Leave Req.  │ Payroll  │  │
│  ├──────────────┼──────────────┼──────────────┼──────────┤  │
│  │  Departments │  Performance │  Transfers   │ Settings │  │
│  └──────────────┴──────────────┴──────────────┴──────────┘  │
│              (Simulates Oracle Database Tables)              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     Data Models (In-Memory)                  │
│  • Users (Authentication)                                    │
│  • Employees (Master data)                                   │
│  • Departments (Organizational structure)                    │
│  • Attendance (Daily records)                                │
│  • LeaveRequests (Workflow)                                  │
│  • PayrollRecords (Monthly processing)                       │
│  • PerformanceReviews (Quarterly evaluations)                │
│  • Transfers (Job history)                                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 📂 Project Structure

```
Employee Payroll & HR System for a Bank/
│
├── index.html          # Main application shell (PeopleSoft Page)
│   ├── Login screen
│   ├── Sidebar navigation
│   ├── Content area
│   └── Script includes
│
├── styles.css          # Complete styling (PeopleSoft Branding)
│   ├── CSS Variables (design tokens)
│   ├── Layout (sidebar, content)
│   ├── Components (cards, tables, forms)
│   ├── Utilities (badges, grids)
│   └── Responsive media queries
│
├── data.js             # Database simulation (Oracle Tables)
│   ├── Users (authentication)
│   ├── Employees (master data)
│   ├── Departments (org structure)
│   ├── Attendance (daily records)
│   ├── LeaveRequests (workflow)
│   ├── PayrollRecords (monthly processing)
│   ├── PerformanceReviews (quarterly)
│   ├── Transfers (job history)
│   └── Settings (configuration)
│
├── app.js              # Application logic (PeopleCode)
│   ├── Authentication
│   ├── Navigation Builder
│   ├── Page Renderers (13 modules)
│   │   ├── Dashboard
│   │   ├── Employees
│   │   ├── Departments
│   │   ├── Profile
│   │   ├── Leave Management
│   │   ├── Attendance
│   │   ├── Payroll
│   │   ├── Performance
│   │   ├── Team (Manager)
│   │   ├── Approvals
│   │   ├── Payroll Run
│   │   ├── Reports
│   │   ├── Transfers
│   │   └── Settings
│   └── Event Handlers
│
└── README.md           # This file (Learning Roadmap)
```

---

## 🎭 User Roles & Permissions

### Employee
- View own profile
- Apply for leave
- View attendance records
- View own payslip
- View performance reviews

### Manager
- All Employee permissions
- View team members
- Approve/reject team leave requests
- View team statistics

### HR
- All Manager permissions
- View all employees
- View all departments
- Run payroll processing
- View HR reports
- View job transfers
- Review all leave requests

### Admin
- Full system access
- All HR permissions
- System settings configuration

---

## 🧮 Business Logic

### PAYE Tax Calculation (Progressive)
```
Up to LRS 150,000    : 0%
LRS 150,001-300,000  : 6% on excess
LRS 300,001-600,000  : LRS 9,000 + 12% on excess
LRS 600,001-900,000  : LRS 45,000 + 18% on excess
Above LRS 900,000    : LRS 99,000 + 24% on excess
```

### EPF/ETF Contributions
- **Employee EPF**: 12% of Basic Salary
- **Employer EPF**: 12% of Basic Salary
- **Employer ETF**: 3% of Basic Salary

### Salary Structure
```
Gross Salary = Basic + HRA (40%) + Special Allowance (15%) 
             + Transport Allowance (LRS 3,000) 
             + Medical Allowance (LRS 2,000) 
             + Overtime
```

---

## 🎨 UI/UX Features

- Professional banking system aesthetic
- Color-coded status badges
- Interactive dashboard cards with hover effects
- Responsive sidebar navigation
- Data tables with hover states
- Visual progress bars for performance ratings
- Gradient headers and cards
- Icon-based navigation

---

## 🔮 Real-World PeopleSoft Equivalents

| This Application | Real PeopleSoft Component |
|------------------|---------------------------|
| data.js | Oracle Database Tables (PS_EMPLOYEE, PS_PAYROLL, etc.) |
| app.js | PeopleCode + Application Engine |
| HTML pages | PeopleSoft Pages (Fluid UI) |
| CSS styling | PeopleSoft Branding |
| Template strings | BI Publisher Reports |
| Tax calculations | PeopleSoft Tax Manager |
| Attendance generation | Time & Labor Module |
| Payroll processing | Payroll for North America |

---

## 📊 Sample Data

The system includes:
- **10 Employees** across 6 departments
- **6 Departments** with budgets and locations
- **8 Leave Requests** in various statuses (Pending, Approved, Rejected)
- **5 Performance Reviews** for Q2 2026
- **3 Job Transfer Records**
- Auto-generated **attendance records** for current month

---

# 📚 PeopleSoft Developer Roadmap

To become a **PeopleSoft Developer**, you need to learn the PeopleSoft ecosystem rather than only a programming language. Since you already have a software engineering background (Java, React, backend, databases), the transition is mainly learning **PeopleTools + PeopleSoft architecture**.

---

## 1. Learn ERP Fundamentals

Understand how large organizations use ERP systems.

### Learn:

* HR Management (HCM)
* Payroll
* Finance (General Ledger, Accounts Payable)
* Procurement
* Employee lifecycle

### Example Workflow:

```text
Employee joins bank
        |
        ▼
HR creates employee record
        |
        ▼
Payroll calculates salary
        |
        ▼
Finance records payment
        |
        ▼
Bank transfers salary
```

---

## 2. Learn PeopleSoft Architecture

Understand these components:

```text
PeopleSoft Application
        |
        |
   PeopleTools
        |
        |
+----------------+
| Application UI |
| PeopleCode     |
| App Engine     |
| Integration    |
+----------------+
        |
        ▼
 Oracle Database
```

### Key Components:

| Component | Purpose |
|-----------|---------|
| **PeopleTools** | Development environment and framework |
| **PeopleCode** | Programming language for business logic |
| **Application Engine** | Batch processing engine |
| **Integration Broker** | SOAP/REST API connectivity |
| **BI Publisher** | Enterprise reporting |
| **Process Scheduler** | Job scheduling and automation |

---

## 3. Learn PeopleTools

Main skills:

### PeopleSoft Application Designer

Used for creating:

* Records (database tables)
* Pages
* Components
* Menus
* Application Packages

### Example:

```text
Employee Payroll Page

Fields:
-----------------
Employee ID
Name
Basic Salary
Tax
Net Salary
-----------------

Save Button
     |
     ▼
PeopleCode Validation
     |
     ▼
Oracle Database
```

---

## 4. Learn PeopleCode

PeopleCode is the main programming language.

### Learn:

* Variables
* Functions
* Events
* Classes
* Application Packages
* Error handling

### Example:

```peoplecode
Local number &bonus;

&bonus = EMPLOYEE.SALARY.Value * 0.10;

EMPLOYEE.BONUS.Value = &bonus;
```

### PeopleCode vs JavaScript Comparison:

| Concept | JavaScript | PeopleCode |
|---------|-----------|------------|
| Variable | `let x = 10;` | `Local number &x = 10;` |
| Object | `obj.method()` | `&obj.Method()` |
| Array | `[1,2,3]` | `CreateArrayAny(1,2,3)` |
| If statement | `if (x > 5)` | `IF x > 5 Then` |
| Loop | `for (let i=0; i<10; i++)` | `For &i = 1 To 10` |

---

## 5. Learn Oracle SQL / PL-SQL

PeopleSoft heavily depends on Oracle databases.

### Learn:

```sql
SELECT *
FROM PS_EMPLOYEE
WHERE EMPL_STATUS = 'A';
```

and:

* Stored procedures
* Views
* Indexes
* Performance tuning

### Key PeopleSoft Tables:

```sql
-- Employee master data
PS_EMPLOYEES

-- Job information
PS_JOBINFO

-- Payroll records
PS_PAY_OFFSET

-- Personal information
PS_PERSONAL_DATA

-- Department information
PS_DEPT_TBL
```

---

## 6. Learn Application Engine

Used for large background processes.

### Examples:

* Monthly payroll processing
* Employee data migration
* Financial calculations

### Example:

```text
Application Engine

START
 |
Load Employees
 |
Calculate Salary
 |
Update Payroll Table
 |
Generate Report
 |
END
```

### Application Engine Structure:

```peoplecode
/* AE Step 1: Load Data */
SQLExec("SELECT * FROM PS_EMPLOYEES WHERE EMPL_STATUS = 'A'", &emplId, &name, &salary);

/* AE Step 2: Process */
&gross = &salary * 1.4;

/* AE Step 3: Save */
SQLExec("UPDATE PS_PAY_OFFSET SET GROSS_PAY = :1 WHERE EMPLID = :2", &gross, &emplId);
```

---

## 7. Learn Integration Broker

For connecting PeopleSoft with external systems.

### Example:

```text
PeopleSoft HR
       |
       |
 REST API
       |
       ▼
Bank Core System
       |
       ▼
Salary Payment
```

### Learn:

* REST APIs
* SOAP services
* JSON/XML messages
* Message Queuing

### Example Integration:

```peoplecode
/* Create REST Service */
%IntBroker.CreateRestService("GET", "/employee/:id", "GetEmployee");

/* Handler */
Local string &emplId = %Request.GetParameter("id");
Local string &json = GetEmployeeJSON(&emplId);

%Response.SetContentType("application/json");
%Response.Write(&json);
```

---

## 8. Practice With a Banking Project

Build a mini project:

### Bank Employee Management System

#### Modules:

```
Bank HR System

Features:
✓ Employee Registration
✓ Salary Management
✓ Leave Management
✓ Payroll Calculation
✓ Loan Deduction
✓ Salary Reports
✓ External Bank API Integration
```

#### Technology:

```
PeopleSoft HCM
PeopleCode
Oracle Database
Application Engine
Integration Broker
BI Publisher
```

---

## 9. Certifications (Optional)

Useful certifications:

* Oracle PeopleSoft HCM
* Oracle PeopleTools
* Oracle Database SQL

---

## 🛤️ Career Path

```
PeopleSoft Developer
        |
        ▼
Senior PeopleSoft Developer
        |
        ▼
PeopleSoft Technical Consultant
        |
        ▼
PeopleSoft Solution Architect
        |
        ▼
ERP Enterprise Architect
```

---

## 💡 For Software Engineers Transitioning to PeopleSoft

Your existing skills are highly valuable:

| Your Current Skills | PeopleSoft Equivalent |
|---------------------|----------------------|
| Java/Spring Boot | PeopleCode/Application Engine |
| REST APIs | Integration Broker |
| SQL/PL-SQL | Oracle Database + PeopleSoft SQL |
| React/Angular | PeopleSoft Fluid UI |
| Git/Version Control | PeopleSoft Projects |
| Testing (JUnit) | PeopleSoft Test Framework |
| CI/CD | PeopleSoft Change Assistant |

### What You Need to Learn:

1. **PeopleTools** - The development IDE (like Eclipse for Java)
2. **PeopleCode** - Similar to Java/VB syntax
3. **PeopleSoft Data Model** - PS_ tables and record fields
4. **ERP Business Processes** - HR, Payroll, Finance workflows
5. **Application Engine** - Batch processing like Spring Batch
6. **Integration Broker** - APIs like Spring Boot REST controllers

### What's Already Easy:

- Database design and SQL
- API development and integration
- Business logic implementation
- Testing and debugging
- System architecture understanding
- Version control and deployment

---

## 📚 Learning Resources

### Official Oracle Documentation
- [Oracle PeopleSoft Documentation](https://docs.oracle.com/cd/E25905_01/index.htm)
- [PeopleTools 8.60](https://docs.oracle.com/en/applications/peoplesoft/2023/)

### Books
- "PeopleSoft for the Oracle DBA"
- "PeopleSoft PeopleCode: A Complete Guide"
- "Oracle PeopleSoft Financial Management"

### Communities
- Oracle Communities (forums.oracle.com)
- LinkedIn PeopleSoft Groups
- PeopleSoft Tipster Blog
- Oracle Learning Library

---

## 📝 Notes

This project demonstrates how a PeopleSoft Developer would:
1. Design relational data models (PS_ tables)
2. Implement business logic in PeopleCode-style JavaScript
3. Create batch processing workflows (payroll runs - Application Engine)
4. Build approval workflows (leave management)
5. Generate statutory reports (EPF/ETF contributions - BI Publisher)
6. Integrate multiple HR modules into a cohesive system

The architecture follows enterprise patterns suitable for large-scale banking applications handling 15,000+ employees across 300+ branches.

---

## 🔗 Repository

**GitHub**: https://github.com/missarii/Employee-Payroll-HR-System-for-a-Bank

---

## 📄 License

This is an educational demonstration project simulating PeopleSoft HCM functionality for learning purposes.

---

## 👨‍💻 Author

Built as a comprehensive example of PeopleSoft HCM development for ABC Bank, demonstrating real-world banking HR and payroll workflows.