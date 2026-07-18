const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'bank_hr_payroll.db');

const sqlScripts = {
  schema: `
    -- Employee Management Tables
    CREATE TABLE IF NOT EXISTS EMPLOYEES (
      EMP_ID VARCHAR2(10) PRIMARY KEY,
      FIRST_NAME VARCHAR2(50) NOT NULL,
      LAST_NAME VARCHAR2(50) NOT NULL,
      EMAIL VARCHAR2(100) UNIQUE NOT NULL,
      PHONE VARCHAR2(20),
      HIRE_DATE DATE NOT NULL,
      JOB_TITLE VARCHAR2(100),
      DEPARTMENT VARCHAR2(100),
      MANAGER_ID VARCHAR2(10),
      SALARY_GRADE VARCHAR2(10),
      STATUS VARCHAR2(20) DEFAULT 'ACTIVE',
      CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UPDATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Payroll Tables
    CREATE TABLE IF NOT EXISTS PAYROLL_PERIODS (
      PERIOD_ID INTEGER PRIMARY KEY AUTOINCREMENT,
      PERIOD_START DATE NOT NULL,
      PERIOD_END DATE NOT NULL,
      PAY_DATE DATE NOT NULL,
      STATUS VARCHAR2(20) DEFAULT 'PENDING',
      CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS PAYROLL_RECORDS (
      RECORD_ID INTEGER PRIMARY KEY AUTOINCREMENT,
      EMP_ID VARCHAR2(10) NOT NULL,
      PERIOD_ID INTEGER NOT NULL,
      BASIC_SALARY DECIMAL(12,2) NOT NULL,
      ALLOWANCES DECIMAL(10,2) DEFAULT 0.00,
      BONUSES DECIMAL(10,2) DEFAULT 0.00,
      DEDUCTIONS DECIMAL(10,2) DEFAULT 0.00,
      TAX DECIMAL(10,2) DEFAULT 0.00,
      NET_PAY DECIMAL(12,2) NOT NULL,
      STATUS VARCHAR2(20) DEFAULT 'PENDING',
      CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (EMP_ID) REFERENCES EMPLOYEES(EMP_ID),
      FOREIGN KEY (PERIOD_ID) REFERENCES PAYROLL_PERIODS(PERIOD_ID)
    );

    -- HR Tables
    CREATE TABLE IF NOT EXISTS LEAVE_REQUESTS (
      LEAVE_ID INTEGER PRIMARY KEY AUTOINCREMENT,
      EMP_ID VARCHAR2(10) NOT NULL,
      LEAVE_TYPE VARCHAR2(50) NOT NULL,
      START_DATE DATE NOT NULL,
      END_DATE DATE NOT NULL,
      REASON TEXT,
      STATUS VARCHAR2(20) DEFAULT 'PENDING',
      APPROVED_BY VARCHAR2(10),
      APPROVED_DATE DATE,
      CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (EMP_ID) REFERENCES EMPLOYEES(EMP_ID)
    );

    CREATE TABLE IF NOT EXISTS ATTENDANCE (
      ATTENDANCE_ID INTEGER PRIMARY KEY AUTOINCREMENT,
      EMP_ID VARCHAR2(10) NOT NULL,
      ATTENDANCE_DATE DATE NOT NULL,
      CHECK_IN TIME,
      CHECK_OUT TIME,
      STATUS VARCHAR2(20) NOT NULL,
      REMARKS TEXT,
      FOREIGN KEY (EMP_ID) REFERENCES EMPLOYEES(EMP_ID)
    );

    CREATE TABLE IF NOT EXISTS PERFORMANCE_REVIEWS (
      REVIEW_ID INTEGER PRIMARY KEY AUTOINCREMENT,
      EMP_ID VARCHAR2(10) NOT NULL,
      REVIEW_PERIOD VARCHAR2(50),
      RATING INTEGER CHECK (RATING >= 1 AND RATING <= 5),
      COMMENTS TEXT,
      REVIEWED_BY VARCHAR2(10),
      REVIEW_DATE DATE NOT NULL,
      FOREIGN KEY (EMP_ID) REFERENCES EMPLOYEES(EMP_ID)
    );

    -- Banking-specific Tables
    CREATE TABLE IF NOT EXISTS BANKING_ACCOUNTS (
      ACCOUNT_ID VARCHAR2(20) PRIMARY KEY,
      EMP_ID VARCHAR2(10) NOT NULL,
      BANK_NAME VARCHAR2(100) NOT NULL,
      ACCOUNT_NUMBER VARCHAR2(30) NOT NULL,
      IFSC_CODE VARCHAR2(20),
      ACCOUNT_TYPE VARCHAR2(20),
      IS_PRIMARY VARCHAR2(1) DEFAULT 'Y',
      FOREIGN KEY (EMP_ID) REFERENCES EMPLOYEES(EMP_ID)
    );

    CREATE TABLE IF NOT EXISTS REGULATORY_REPORTS (
      REPORT_ID INTEGER PRIMARY KEY AUTOINCREMENT,
      REPORT_TYPE VARCHAR2(100) NOT NULL,
      REPORT_PERIOD VARCHAR2(50),
      GENERATED_DATE DATE NOT NULL,
      FILE_PATH VARCHAR2(500),
      STATUS VARCHAR2(20) DEFAULT 'GENERATED'
    );
  `,

  indexes: `
    CREATE INDEX IF NOT EXISTS idx_emp_dept ON EMPLOYEES(DEPARTMENT);
    CREATE INDEX IF NOT EXISTS idx_payroll_emp ON PAYROLL_RECORDS(EMP_ID);
    CREATE INDEX IF NOT EXISTS idx_payroll_period ON PAYROLL_RECORDS(PERIOD_ID);
    CREATE INDEX IF NOT EXISTS idx_leave_emp ON LEAVE_REQUESTS(EMP_ID);
    CREATE INDEX IF NOT EXISTS idx_attendance_emp ON ATTENDANCE(EMP_ID, ATTENDANCE_DATE);
  `,

  seedData: `
    INSERT OR IGNORE INTO EMPLOYEES (EMP_ID, FIRST_NAME, LAST_NAME, EMAIL, PHONE, HIRE_DATE, JOB_TITLE, DEPARTMENT, MANAGER_ID, SALARY_GRADE, STATUS)
    VALUES
      ('EMP001', 'John', 'Doe', 'john.doe@bank.com', '+1-555-0101', '2020-01-15', 'Senior Manager', 'Finance', NULL, 'L10', 'ACTIVE'),
      ('EMP002', 'Jane', 'Smith', 'jane.smith@bank.com', '+1-555-0102', '2021-03-20', 'HR Specialist', 'Human Resources', 'EMP001', 'L8', 'ACTIVE'),
      ('EMP003', 'Robert', 'Johnson', 'robert.johnson@bank.com', '+1-555-0103', '2019-07-01', 'Financial Analyst', 'Finance', 'EMP001', 'L7', 'ACTIVE');

    INSERT OR IGNORE INTO BANKING_ACCOUNTS (ACCOUNT_ID, EMP_ID, BANK_NAME, ACCOUNT_NUMBER, IFSC_CODE, ACCOUNT_TYPE, IS_PRIMARY)
    VALUES
      ('ACCT001', 'EMP001', 'First National Bank', '1234567890', 'FNBK0001234', 'SAVINGS', 'Y'),
      ('ACCT002', 'EMP002', 'City Bank', '9876543210', 'CITY0012345', 'CHECKING', 'Y'),
      ('ACCT003', 'EMP003', 'First National Bank', '5555555555', 'FNBK0001234', 'SAVINGS', 'Y');
  `
};

function initializeDatabase() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Failed to connect to database:', err.message);
        reject(err);
        return;
      }
      console.log('Connected to Oracle Database (SQLite simulation)');

      db.exec(sqlScripts.schema, (err) => {
        if (err) {
          console.error('Schema creation failed:', err.message);
          reject(err);
          return;
        }
        console.log('Database schema created/verified');

        db.exec(sqlScripts.indexes, (err) => {
          if (err) {
            console.error('Index creation failed:', err.message);
            reject(err);
            return;
          }
          console.log('Indexes created/verified');

          db.exec(sqlScripts.seedData, (err) => {
            if (err) {
              console.error('Seed data insertion failed:', err.message);
              reject(err);
              return;
            }
            console.log('Seed data inserted');
            
            db.close((err) => {
              if (err) {
                console.error('Failed to close database:', err.message);
                reject(err);
                return;
              }
              console.log('Database initialization completed successfully');
              resolve();
            });
          });
        });
      });
    });
  });
}

// PL/SQL Stored Procedure Definitions
const plsqlProcedures = {
  CALCULATE_PAYROLL: `
    CREATE OR REPLACE PROCEDURE CALCULATE_PAYROLL (
      p_period_id IN NUMBER,
      p_emp_id IN VARCHAR2 DEFAULT NULL
    ) AS
      v_basic_salary NUMBER(12,2);
      v_allowances NUMBER(10,2);
      v_bonuses NUMBER(10,2);
      v_deductions NUMBER(10,2);
      v_tax NUMBER(10,2);
      v_net_pay NUMBER(12,2);
    BEGIN
      FOR rec IN (
        SELECT e.EMP_ID, e.SALARY_GRADE
        FROM EMPLOYEES e
        WHERE e.STATUS = 'ACTIVE'
        AND (p_emp_id IS NULL OR e.EMP_ID = p_emp_id)
      ) LOOP
        SELECT SALARY INTO v_basic_salary
        FROM SALARY_GRADES
        WHERE GRADE_CODE = rec.SALARY_GRADE;

        v_allowances := v_basic_salary * 0.15;
        v_bonuses := 0;
        v_deductions := v_basic_salary * 0.12;
        v_tax := (v_basic_salary + v_allowances) * 0.10;
        v_net_pay := v_basic_salary + v_allowances + v_bonuses - v_deductions - v_tax;

        INSERT INTO PAYROLL_RECORDS (
          EMP_ID, PERIOD_ID, BASIC_SALARY, ALLOWANCES, BONUSES, DEDUCTIONS, TAX, NET_PAY, STATUS
        ) VALUES (
          rec.EMP_ID, p_period_id, v_basic_salary, v_allowances, v_bonuses, v_deductions, v_tax, v_net_pay, 'CALCULATED'
        );
      END LOOP;
      COMMIT;
    END;
  `,

  VALIDATE_LEAVE: `
    CREATE OR REPLACE FUNCTION VALIDATE_LEAVE (
      p_emp_id IN VARCHAR2,
      p_start_date IN DATE,
      p_end_date IN DATE
    ) RETURN NUMBER AS
      v_leave_balance NUMBER;
      v_days_requested NUMBER;
    BEGIN
      SELECT BALANCE INTO v_leave_balance
      FROM LEAVE_BALANCES
      WHERE EMP_ID = p_emp_id
      AND YEAR = EXTRACT(YEAR FROM p_start_date);

      v_days_requested := p_end_date - p_start_date + 1;

      IF v_days_requested > v_leave_balance THEN
        RETURN 0; -- Insufficient balance
      END IF;

      UPDATE LEAVE_BALANCES
      SET BALANCE = BALANCE - v_days_requested
      WHERE EMP_ID = p_emp_id
      AND YEAR = EXTRACT(YEAR FROM p_start_date);

      RETURN 1; -- Valid
    END;
  `
};

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('\nPL/SQL Procedures (for Oracle deployment):');
      console.log(plsqlProcedures.CALCULATE_PAYROLL);
      console.log('\n' + plsqlProcedures.VALIDATE_LEAVE);
      process.exit(0);
    })
    .catch(err => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}

module.exports = { initializeDatabase, sqlScripts, plsqlProcedures };