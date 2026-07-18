# Employee Payroll & HR System for a Bank

A comprehensive PeopleSoft Stack-based Employee Payroll & HR System designed for banking institutions. This system implements the complete PeopleSoft architecture including PeopleTools, PeopleCode, Oracle Database, Application Engine, and Integration Broker.

## Architecture

```
├── Frontend Layer (PeopleTools)
│      ├── Pages
│      ├── Components
│      ├── Navigation
│      └── Workflows
├── Business Logic Layer (PeopleCode)
│      ├── Validations
│      ├── Rules
│      └── Processes
├── Database Layer (Oracle Database)
│      ├── SQL
│      └── PL/SQL
├── Batch Processing (Application Engine)
└── Integration Layer (Integration Broker)
      ├── REST APIs
      └── SOAP Services
```

## UI Screenshots

### Home Page
![Home](./screenshots/01-home.png)

### Dashboard
![Dashboard](./screenshots/02-dashboard.png)

### Employee Management
![Employees](./screenshots/03-employees.png)

### Payroll Management
![Payroll](./screenshots/04-payroll.png)

### Leave Management
![Leave](./screenshots/05-leave.png)

### Attendance Management
![Attendance](./screenshots/06-attendance.png)

### Performance Management
![Performance](./screenshots/07-performance.png)

### Regulatory Reports
![Reports](./screenshots/08-reports.png)

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (PeopleTools Pages, Components, Navigation, Workflows)
- **Backend**: Node.js / Express (PeopleCode simulation)
- **Database**: SQLite (Oracle SQL / PL/SQL schema ready)
- **Batch Processing**: Custom Application Engine (scheduled jobs)
- **Integration**: REST APIs + SOAP Web Services (Integration Broker)

## Features

- Employee Management (Onboarding, Profile, Records)
- Payroll Processing (Salary, Deductions, Bonuses)
- HR Services (Leave, Attendance, Performance)
- Banking-specific Compliance (Regulatory Reports)
- Workflow Automation (Leave Approval)
- REST & SOAP Integration

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Initialize database: `node database/init-db.js`
4. Start the application: `npm start`
5. Access the application at `http://localhost:3000`

## Project Structure

```
├── app.js
├── database/
│   ├── init-db.js
│   ├── db-connection.js
│   └── PL-SQL/stored-procedures.sql
├── business-logic/
│   ├── Validations/
│   ├── Rules/
│   └── Processes/
├── integration/
│   ├── REST/api-routes.js
│   └── SOAP/soap-service.js
├── frontend/
│   ├── Navigation/routes.js
│   ├── Pages/
│   ├── Components/
│   └── Workflows/
├── batch/application-engine.js
├── public/
│   ├── index.html
│   ├── dashboard.html
│   ├── employees.html
│   ├── payroll.html
│   ├── leave.html
│   ├── attendance.html
│   ├── performance.html
│   ├── reports.html
│   └── js/
│       ├── app.js
│       ├── employee.js
│       ├── payroll.js
│       ├── leave.js
│       ├── attendance.js
│       ├── performance.js
│       └── reports.js
└── screenshots/
```

## License

Proprietary - Bank Internal Use Only