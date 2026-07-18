# Oracle PeopleSoft HCM - Employee Payroll & HR System for ABC Bank

A comprehensive simulation of an enterprise-grade Human Capital Management (HCM) system built to demonstrate how a PeopleSoft Developer would implement employee payroll and HR processes for a major banking institution.

## 🏦 Project Overview

This application simulates **Oracle PeopleSoft HCM** functionality for **ABC Bank**, managing HR and payroll operations for 10 employees across 6 departments. It replicates real-world banking workflows including leave management, payroll processing with EPF/ETF calculations, attendance tracking, and performance evaluations.

---

## ✨ Features

### 🔐 Authentication & Authorization
- Role-based login system (Employee, Manager, HR, Admin)
- Session management with persistent login
- Secure credential validation

### 👥 Employee Management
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

### ⏰ Attendance Tracking
- Daily attendance records with status (Present, Absent, Late, Half-day, Overtime)
- Check-in/Check-out timestamps
- Working hours calculation
- Monthly attendance summary with statistics

### 💰 Payroll Processing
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

### 📊 HR Reports & Analytics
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
- **HTML5** - Semantic markup and structure
- **CSS3** - Styling with CSS Grid, Flexbox, custom properties
- **Vanilla JavaScript (ES6+)** - Application logic, DOM manipulation
- **No external dependencies** - Pure client-side implementation

### Backend (Simulated)
- **JavaScript Module Pattern** - Database abstraction layer
- **Oracle PeopleSoft HCM Concepts** (simulated):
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

### Component Breakdown

#### 1. **Presentation Layer** (`index.html`, `styles.css`)
- Single Page Application (SPA) architecture
- Login screen with demo account instructions
- Sidebar navigation with role-based menu items
- Dynamic content area for page rendering
- Responsive design with mobile support

#### 2. **Application Controller** (`app.js`)
- **Initialization**: DOMContentLoaded event handling
- **Authentication**: Login/logout with sessionStorage
- **Navigation**: Dynamic menu building based on user role
- **Page Renderers**: 13 specialized renderer functions
- **Event Management**: Form submissions, button handlers
- **State Management**: Current user and page tracking

#### 3. **Database Module** (`data.js`)
- **Module Pattern**: IIFE (Immediately Invoked Function Expression)
- **Private State**: Encapsulated data arrays
- **Public API**: Exposed methods for data operations
- **Data Generation**: Automated attendance record generation
- **Business Logic**: PAYE tax calculations, payroll processing

### Data Flow

```
User Login
    │
    ▼
Database.authenticate() → Returns User + Employee
    │
    ▼
showMainApp() → Build Navigation → Render Dashboard
    │
    ├─→ Navigate to Page
    │       │
    │       ▼
    │   renderPage(page) → Specific Renderer
    │       │
    │       ▼
    │   HTML Template Generation
    │       │
    │       ▼
    │   DOM Injection + Event Binding
    │
    └─→ User Interaction
            │
            ▼
        Database API Methods (CRUD operations)
            │
            ▼
        UI Update / Alert / Re-render
```

---

## 📂 Project Structure

```
Employee Payroll & HR System for a Bank/
│
├── index.html          # Main application shell
│   ├── Login screen
│   ├── Sidebar navigation
│   ├── Content area
│   └── Script includes
│
├── styles.css          # Complete styling
│   ├── CSS Variables (design tokens)
│   ├── Layout (sidebar, content)
│   ├── Components (cards, tables, forms)
│   ├── Utilities (badges, badges, grids)
│   └── Responsive media queries
│
├── data.js             # Database simulation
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
└── app.js              # Application logic
    ├── Authentication
    ├── Navigation Builder
    ├── Page Renderers (13 modules)
    │   ├── Dashboard
    │   ├── Employees
    │   ├── Departments
    │   ├── Profile
    │   ├── Leave Management
    │   ├── Attendance
    │   ├── Payroll
    │   ├── Performance
    │   ├── Team (Manager)
    │   ├── Approvals
    │   ├── Payroll Run
    │   ├── Reports
    │   ├── Transfers
    │   └── Settings
    └── Event Handlers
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

## 🚀 How to Run

1. **Clone or download** the project folder
2. **Open** `index.html` in any modern web browser
3. **Login** with demo credentials:
   - Employee: `emp001` / `password`
   - Manager: `mgr001` / `password`
   - HR: `hr001` / `password`
   - Admin: `admin` / `password`

**No build process or server required** - It's a static HTML/CSS/JS application.

---

## 🎯 Use Cases Demonstrated

1. **Employee Self-Service**: Profile viewing, leave application, payslip access
2. **Manager Workflow**: Team oversight, leave approvals
3. **HR Operations**: Employee directory, payroll processing, report generation
4. **Payroll Processing**: End-of-month salary calculation with statutory deductions
5. **Compliance**: EPF/ETF calculations, tax deductions
6. **Performance Management**: Review cycles and rating tracking

---

## 🔧 Configuration

System settings can be found in the **Settings** page (Admin access):
- Company name
- Currency (LKR)
- PAYE tax thresholds
- EPF/ETF rates
- Working hours
- Overtime multiplier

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
| data.js | Oracle Database Tables |
| app.js | PeopleCode + Application Engine |
| HTML pages | PeopleSoft Pages (Fluid UI) |
| CSS styling | PeopleSoft Branding |
| Template strings | BI Publisher Reports |
| Tax calculations | PeopleSoft Tax Manager |
| Attendance generation | Time & Labor Module |
| Payroll processing | Payroll for North America |

---

## 📝 License

This is an educational demonstration project simulating PeopleSoft HCM functionality for learning purposes.

---

## 👨‍💻 Developer Notes

This project demonstrates how a PeopleSoft Developer would:
1. Design relational data models
2. Implement business logic in PeopleCode-style JavaScript
3. Create batch processing workflows (payroll runs)
4. Build approval workflows (leave management)
5. Generate statutory reports (EPF/ETF contributions)
6. Integrate multiple HR modules into a cohesive system

The architecture follows enterprise patterns suitable for large-scale banking applications handling 15,000+ employees across 300+ branches.