-- =============================================================================
-- Employee Payroll & HR System for a Bank
-- Oracle PL/SQL Stored Procedures, Functions, and Packages
-- =============================================================================

-- =============================================================================
-- PACKAGE: PKG_HR_MANAGEMENT
-- Description: HR operations package
-- =============================================================================

CREATE OR REPLACE PACKAGE PKG_HR_MANAGEMENT AS
  
  -- Procedure to create a new employee record
  PROCEDURE CREATE_EMPLOYEE (
    p_emp_id IN EMPLOYEES.EMP_ID%TYPE,
    p_first_name IN EMPLOYEES.FIRST_NAME%TYPE,
    p_last_name IN EMPLOYEES.LAST_NAME%TYPE,
    p_email IN EMPLOYEES.EMAIL%TYPE,
    p_phone IN EMPLOYEES.PHONE%TYPE,
    p_hire_date IN EMPLOYEES.HIRE_DATE%TYPE,
    p_job_title IN EMPLOYEES.JOB_TITLE%TYPE,
    p_department IN EMPLOYEES.DEPARTMENT%TYPE,
    p_manager_id IN EMPLOYEES.MANAGER_ID%TYPE,
    p_salary_grade IN EMPLOYEES.SALARY_GRADE%TYPE
  );

  -- Function to validate employee email format
  FUNCTION VALIDATE_EMAIL(p_email IN VARCHAR2) RETURN BOOLEAN;

  -- Procedure to update employee status
  PROCEDURE UPDATE_EMPLOYEE_STATUS (
    p_emp_id IN EMPLOYEES.EMP_ID%TYPE,
    p_status IN EMPLOYEES.STATUS%TYPE
  );

  -- Function to calculate employee tenure in years
  FUNCTION CALCULATE_TENURE(p_emp_id IN EMPLOYEES.EMP_ID%TYPE) RETURN NUMBER;

END PKG_HR_MANAGEMENT;
/

-- =============================================================================
-- PACKAGE BODY: PKG_HR_MANAGEMENT
-- =============================================================================

CREATE OR REPLACE PACKAGE BODY PKG_HR_MANAGEMENT AS

  PROCEDURE CREATE_EMPLOYEE (
    p_emp_id IN EMPLOYEES.EMP_ID%TYPE,
    p_first_name IN EMPLOYEES.FIRST_NAME%TYPE,
    p_last_name IN EMPLOYEES.LAST_NAME%TYPE,
    p_email IN EMPLOYEES.EMAIL%TYPE,
    p_phone IN EMPLOYEES.PHONE%TYPE,
    p_hire_date IN EMPLOYEES.HIRE_DATE%TYPE,
    p_job_title IN EMPLOYEES.JOB_TITLE%TYPE,
    p_department IN EMPLOYEES.DEPARTMENT%TYPE,
    p_manager_id IN EMPLOYEES.MANAGER_ID%TYPE,
    p_salary_grade IN EMPLOYEES.SALARY_GRADE%TYPE
  ) IS
  BEGIN
    INSERT INTO EMPLOYEES (
      EMP_ID, FIRST_NAME, LAST_NAME, EMAIL, PHONE, HIRE_DATE,
      JOB_TITLE, DEPARTMENT, MANAGER_ID, SALARY_GRADE, STATUS
    ) VALUES (
      p_emp_id, p_first_name, p_last_name, p_email, p_phone, p_hire_date,
      p_job_title, p_department, p_manager_id, p_salary_grade, 'ACTIVE'
    );
    
    COMMIT;
    
    -- Log the employee creation
    INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES)
    VALUES ('EMPLOYEES', 'INSERT', p_emp_id, USER, SYSDATE, 
            'Created employee: ' || p_first_name || ' ' || p_last_name);
    COMMIT;
    
  EXCEPTION
    WHEN DUP_VAL_ON_INDEX THEN
      RAISE_APPLICATION_ERROR(-20001, 'Employee ID or Email already exists');
    WHEN OTHERS THEN
      ROLLBACK;
      RAISE_APPLICATION_ERROR(-20002, 'Error creating employee: ' || SQLERRM);
  END CREATE_EMPLOYEE;

  FUNCTION VALIDATE_EMAIL(p_email IN VARCHAR2) RETURN BOOLEAN IS
  BEGIN
    RETURN REGEXP_LIKE(p_email, '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');
  END VALIDATE_EMAIL;

  PROCEDURE UPDATE_EMPLOYEE_STATUS (
    p_emp_id IN EMPLOYEES.EMP_ID%TYPE,
    p_status IN EMPLOYEES.STATUS%TYPE
  ) IS
  BEGIN
    UPDATE EMPLOYEES
    SET STATUS = p_status,
        UPDATED_AT = SYSDATE
    WHERE EMP_ID = p_emp_id;
    
    IF SQL%NOTFOUND THEN
      RAISE_APPLICATION_ERROR(-20003, 'Employee ID not found');
    END IF;
    
    COMMIT;
  END UPDATE_EMPLOYEE_STATUS;

  FUNCTION CALCULATE_TENURE(p_emp_id IN EMPLOYEES.EMP_ID%TYPE) RETURN NUMBER IS
    v_hire_date DATE;
    v_tenure NUMBER;
  BEGIN
    SELECT HIRE_DATE INTO v_hire_date
    FROM EMPLOYEES
    WHERE EMP_ID = p_emp_id;
    
    v_tenure := MONTHS_BETWEEN(SYSDATE, v_hire_date) / 12;
    RETURN ROUND(v_tenure, 2);
    
  EXCEPTION
    WHEN NO_DATA_FOUND THEN
      RETURN -1;
  END CALCULATE_TENURE;

END PKG_HR_MANAGEMENT;
/

-- =============================================================================
-- PACKAGE: PKG_PAYROLL_PROCESSING
-- Description: Payroll calculations and processing
-- =============================================================================

CREATE OR REPLACE PACKAGE PKG_PAYROLL_PROCESSING AS
  
  -- Main payroll calculation procedure (triggered by Application Engine)
  PROCEDURE CALCULATE_PAYROLL(
    p_period_id IN PAYROLL_PERIODS.PERIOD_ID%TYPE,
    p_emp_id IN EMPLOYEES.EMP_ID%TYPE DEFAULT NULL
  );

  -- Apply tax deductions based on banking regulations
  PROCEDURE APPLY_TAX_DEDUCTIONS(
    p_record_id IN PAYROLL_RECORDS.RECORD_ID%TYPE
  );

  -- Generate payslip
  FUNCTION GENERATE_PAYSLIP(
    p_record_id IN PAYROLL_RECORDS.RECORD_ID%TYPE
  ) RETURN CLOB;

  -- Validate payroll before processing
  FUNCTION VALIDATE_PAYROLL(
    p_period_id IN PAYROLL_PERIODS.PERIOD_ID%TYPE
  ) RETURN BOOLEAN;

END PKG_PAYROLL_PROCESSING;
/

-- =============================================================================
-- PACKAGE BODY: PKG_PAYROLL_PROCESSING
-- =============================================================================

CREATE OR REPLACE PACKAGE BODY PKG_PAYROLL_PROCESSING AS

  PROCEDURE CALCULATE_PAYROLL(
    p_period_id IN PAYROLL_PERIODS.PERIOD_ID%TYPE,
    p_emp_id IN EMPLOYEES.EMP_ID%TYPE DEFAULT NULL
  ) IS
    CURSOR emp_cur IS
      SELECT e.EMP_ID, e.SALARY_GRADE
      FROM EMPLOYEES e
      WHERE e.STATUS = 'ACTIVE'
      AND (p_emp_id IS NULL OR e.EMP_ID = p_emp_id);
    
    v_basic_salary NUMBER(12,2);
    v_allowances NUMBER(10,2);
    v_bonuses NUMBER(10,2);
    v_deductions NUMBER(10,2);
    v_tax NUMBER(10,2);
    v_net_pay NUMBER(12,2);
  BEGIN
    -- Update payroll period status
    UPDATE PAYROLL_PERIODS
    SET STATUS = 'PROCESSING'
    WHERE PERIOD_ID = p_period_id;
    COMMIT;
    
    FOR rec IN emp_cur LOOP
      -- Get basic salary from salary grade (simplified)
      v_basic_salary := 5000.00; -- Should fetch from SALARY_GRADES table
      
      -- Calculate components
      v_allowances := v_basic_salary * 0.15;  -- 15% allowances
      v_bonuses := 0;  -- Calculated separately
      v_deductions := v_basic_salary * 0.12;  -- 12% deductions (PF, insurance)
      
      -- Calculate tax (progressive)
      v_tax := CALCULATE_TAX(v_basic_salary + v_allowances);
      
      -- Net pay calculation
      v_net_pay := v_basic_salary + v_allowances + v_bonuses - v_deductions - v_tax;
      
      -- Insert payroll record
      INSERT INTO PAYROLL_RECORDS (
        EMP_ID, PERIOD_ID, BASIC_SALARY, ALLOWANCES, BONUSES, DEDUCTIONS, TAX, NET_PAY, STATUS
      ) VALUES (
        rec.EMP_ID, p_period_id, v_basic_salary, v_allowances, v_bonuses, v_deductions, v_tax, v_net_pay, 'CALCULATED'
      );
    END LOOP;
    
    -- Mark period as completed
    UPDATE PAYROLL_PERIODS
    SET STATUS = 'COMPLETED'
    WHERE PERIOD_ID = p_period_id;
    COMMIT;
    
  EXCEPTION
    WHEN OTHERS THEN
      UPDATE PAYROLL_PERIODS
      SET STATUS = 'FAILED'
      WHERE PERIOD_ID = p_period_id;
      COMMIT;
      RAISE_APPLICATION_ERROR(-20010, 'Payroll calculation failed: ' || SQLERRM);
  END CALCULATE_PAYROLL;

  PROCEDURE APPLY_TAX_DEDUCTIONS(
    p_record_id IN PAYROLL_RECORDS.RECORD_ID%TYPE
  ) IS
    v_gross_salary NUMBER(12,2);
    v_tax_amount NUMBER(10,2);
  BEGIN
    SELECT BASIC_SALARY + ALLOWANCES + BONUSES
    INTO v_gross_salary
    FROM PAYROLL_RECORDS
    WHERE RECORD_ID = p_record_id;
    
    v_tax_amount := CALCULATE_TAX(v_gross_salary);
    
    UPDATE PAYROLL_RECORDS
    SET TAX = v_tax_amount,
        NET_PAY = BASIC_SALARY + ALLOWANCES + BONUSES - DEDUCTIONS - v_tax_amount
    WHERE RECORD_ID = p_record_id;
    COMMIT;
  END APPLY_TAX_DEDUCTIONS;

  FUNCTION GENERATE_PAYSLIP(
    p_record_id IN PAYROLL_RECORDS.RECORD_ID%TYPE
  ) RETURN CLOB IS
    v_payslip CLOB;
    v_emp_name VARCHAR2(100);
    v_record PAYROLL_RECORDS%ROWTYPE;
  BEGIN
    SELECT * INTO v_record FROM PAYROLL_RECORDS WHERE RECORD_ID = p_record_id;
    
    SELECT FIRST_NAME || ' ' || LAST_NAME INTO v_emp_name
    FROM EMPLOYEES WHERE EMP_ID = v_record.EMP_ID;
    
    v_payslip := 'BANK PAYROLL - PAYSLIP' || CHR(10) || CHR(10);
    v_payslip := v_payslip || 'Employee: ' || v_emp_name || CHR(10);
    v_payslip := v_payslip || 'Employee ID: ' || v_record.EMP_ID || CHR(10);
    v_payslip := v_payslip || 'Period: ' || TO_CHAR(v_record.CREATED_AT, 'YYYY-MM-DD') || CHR(10);
    v_payslip := v_payslip || '--------------------------------' || CHR(10);
    v_payslip := v_payslip || 'Basic Salary: $' || TO_CHAR(v_record.BASIC_SALARY) || CHR(10);
    v_payslip := v_payslip || 'Allowances: $' || TO_CHAR(v_record.ALLOWANCES) || CHR(10);
    v_payslip := v_payslip || 'Bonuses: $' || TO_CHAR(v_record.BONUSES) || CHR(10);
    v_payslip := v_payslip || 'Deductions: $' || TO_CHAR(v_record.DEDUCTIONS) || CHR(10);
    v_payslip := v_payslip || 'Tax: $' || TO_CHAR(v_record.TAX) || CHR(10);
    v_payslip := v_payslip || '--------------------------------' || CHR(10);
    v_payslip := v_payslip || 'Net Pay: $' || TO_CHAR(v_record.NET_PAY) || CHR(10);
    
    RETURN v_payslip;
  END GENERATE_PAYSLIP;

  FUNCTION VALIDATE_PAYROLL(
    p_period_id IN PAYROLL_PERIODS.PERIOD_ID%TYPE
  ) RETURN BOOLEAN IS
    v_count NUMBER;
  BEGIN
    SELECT COUNT(*) INTO v_count
    FROM PAYROLL_RECORDS
    WHERE PERIOD_ID = p_period_id;
    RETURN v_count > 0;
  END VALIDATE_PAYROLL;

END PKG_PAYROLL_PROCESSING;
/

-- =============================================================================
-- PACKAGE: PKG_LEAVE_MANAGEMENT
-- Description: Leave processing and approvals
-- =============================================================================

CREATE OR REPLACE PACKAGE PKG_LEAVE_MANAGEMENT AS
  PROCEDURE SUBMIT_LEAVE_REQUEST (
    p_emp_id IN LEAVE_REQUESTS.EMP_ID%TYPE,
    p_leave_type IN LEAVE_REQUESTS.LEAVE_TYPE%TYPE,
    p_start_date IN LEAVE_REQUESTS.START_DATE%TYPE,
    p_end_date IN LEAVE_REQUESTS.END_DATE%TYPE,
    p_reason IN LEAVE_REQUESTS.REASON%TYPE
  );

  PROCEDURE APPROVE_LEAVE (
    p_leave_id IN LEAVE_REQUESTS.LEAVE_ID%TYPE,
    p_approved_by IN LEAVE_REQUESTS.APPROVED_BY%TYPE
  );

  PROCEDURE REJECT_LEAVE (
    p_leave_id IN LEAVE_REQUESTS.LEAVE_ID%TYPE,
    p_approved_by IN LEAVE_REQUESTS.APPROVED_BY%TYPE
  );

  FUNCTION CHECK_LEAVE_BALANCE(
    p_emp_id IN VARCHAR2,
    p_start_date IN DATE,
    p_end_date IN DATE
  ) RETURN BOOLEAN;

END PKG_LEAVE_MANAGEMENT;
/

CREATE OR REPLACE PACKAGE BODY PKG_LEAVE_MANAGEMENT AS

  PROCEDURE SUBMIT_LEAVE_REQUEST (
    p_emp_id IN LEAVE_REQUESTS.EMP_ID%TYPE,
    p_leave_type IN LEAVE_REQUESTS.LEAVE_TYPE%TYPE,
    p_start_date IN LEAVE_REQUESTS.START_DATE%TYPE,
    p_end_date IN LEAVE_REQUESTS.END_DATE%TYPE,
    p_reason IN LEAVE_REQUESTS.REASON%TYPE
  ) IS
  BEGIN
    INSERT INTO LEAVE_REQUESTS (
      EMP_ID, LEAVE_TYPE, START_DATE, END_DATE, REASON, STATUS
    ) VALUES (
      p_emp_id, p_leave_type, p_start_date, p_end_date, p_reason, 'PENDING'
    );
    COMMIT;
  END SUBMIT_LEAVE_REQUEST;

  PROCEDURE APPROVE_LEAVE (
    p_leave_id IN LEAVE_REQUESTS.LEAVE_ID%TYPE,
    p_approved_by IN LEAVE_REQUESTS.APPROVED_BY%TYPE
  ) IS
  BEGIN
    UPDATE LEAVE_REQUESTS
    SET STATUS = 'APPROVED',
        APPROVED_BY = p_approved_by,
        APPROVED_DATE = SYSDATE
    WHERE LEAVE_ID = p_leave_id;
    COMMIT;
  END APPROVE_LEAVE;

  FUNCTION CHECK_LEAVE_BALANCE(
    p_emp_id IN VARCHAR2,
    p_start_date IN DATE,
    p_end_date IN DATE
  ) RETURN BOOLEAN IS
    v_days NUMBER := p_end_date - p_start_date + 1;
    v_balance NUMBER;
  BEGIN
    SELECT BALANCE INTO v_balance
    FROM LEAVE_BALANCES
    WHERE EMP_ID = p_emp_id
    AND YEAR = EXTRACT(YEAR FROM p_start_date);
    
    RETURN v_balance >= v_days;
  END CHECK_LEAVE_BALANCE;

END PKG_LEAVE_MANAGEMENT;
/

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================

-- Tax calculation function (progressive tax rates)
CREATE OR REPLACE FUNCTION CALCULATE_TAX(p_income IN NUMBER) RETURN NUMBER IS
  v_tax NUMBER(10,2) := 0;
BEGIN
  IF p_income <= 5000 THEN
    v_tax := p_income * 0.10;
  ELSIF p_income <= 10000 THEN
    v_tax := 500 + (p_income - 5000) * 0.15;
  ELSIF p_income <= 20000 THEN
    v_tax := 1250 + (p_income - 10000) * 0.20;
  ELSE
    v_tax := 3250 + (p_income - 20000) * 0.25;
  END IF;
  RETURN ROUND(v_tax, 2);
END CALCULATE_TAX;
/

-- =============================================================================
-- TRIGGERS
-- =============================================================================

-- Audit trigger for employee changes
CREATE OR REPLACE TRIGGER TRG_EMPLOYEE_AUDIT
  AFTER INSERT OR UPDATE OR DELETE ON EMPLOYEES
  FOR EACH ROW
BEGIN
  IF INSERTING THEN
    INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES)
    VALUES ('EMPLOYEES', 'INSERT', :NEW.EMP_ID, USER, SYSDATE, 
            'Created employee: ' || :NEW.FIRST_NAME || ' ' || :NEW.LAST_NAME);
  ELSIF UPDATING THEN
    INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES)
    VALUES ('EMPLOYEES', 'UPDATE', :NEW.EMP_ID, USER, SYSDATE, 
            'Updated employee: ' || :NEW.FIRST_NAME || ' ' || :NEW.LAST_NAME);
  ELSIF DELETING THEN
    INSERT INTO AUDIT_LOG (TABLE_NAME, OPERATION, RECORD_ID, CHANGED_BY, CHANGE_DATE, NEW_VALUES)
    VALUES ('EMPLOYEES', 'DELETE', :OLD.EMP_ID, USER, SYSDATE, 
            'Deleted employee: ' || :OLD.FIRST_NAME || ' ' || :OLD.LAST_NAME);
  END IF;
END;
/