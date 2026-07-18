/**
 * PeopleSoft Application Engine - Batch Processing
 * Handles scheduled jobs and batch operations
 */

class ApplicationEngine {
  constructor() {
    this.jobs = new Map();
    this.schedulerInterval = null;
    this.isRunning = false;
  }

  // Register a batch job
  registerJob(jobName, jobFunction, schedule) {
    this.jobs.set(jobName, {
      name: jobName,
      function: jobFunction,
      schedule: schedule,
      lastRun: null,
      nextRun: this.calculateNextRun(schedule),
      status: 'REGISTERED'
    });
  }

  // Calculate next run time based on cron-like schedule
  calculateNextRun(schedule) {
    const now = new Date();
    const [hours, minutes] = schedule.split(':').map(Number);
    
    const nextRun = new Date(now);
    nextRun.setHours(hours, minutes, 0, 0);
    
    if (nextRun <= now) {
      nextRun.setDate(nextRun.getDate() + 1);
    }
    
    return nextRun;
  }

  // Start the batch scheduler
  startScheduler() {
    if (this.isRunning) {
      console.log('Application Engine scheduler is already running');
      return;
    }

    this.isRunning = true;
    console.log('Application Engine scheduler started');

    // Check every minute for jobs to run
    this.schedulerInterval = setInterval(() => {
      this.checkAndRunJobs();
    }, 60000);

    // Run initial check
    setTimeout(() => this.checkAndRunJobs(), 5000);
  }

  // Stop the batch scheduler
  stopScheduler() {
    if (this.schedulerInterval) {
      clearInterval(this.schedulerInterval);
      this.schedulerInterval = null;
    }
    this.isRunning = false;
    console.log('Application Engine scheduler stopped');
  }

  // Check and run jobs that are due
  async checkAndRunJobs() {
    const now = new Date();
    
    for (const [jobName, job] of this.jobs) {
      if (job.nextRun <= now) {
        console.log(`Running scheduled job: ${jobName}`);
        
        try {
          job.status = 'RUNNING';
          await job.function();
          job.status = 'COMPLETED';
          job.lastRun = now;
          job.nextRun = this.calculateNextRun(job.schedule);
          console.log(`Job ${jobName} completed successfully`);
        } catch (error) {
          job.status = 'FAILED';
          console.error(`Job ${jobName} failed:`, error);
        }
      }
    }
  }

  // Run a job immediately (outside schedule)
  async runJobNow(jobName) {
    const job = this.jobs.get(jobName);
    if (!job) {
      throw new Error(`Job ${jobName} not found`);
    }

    console.log(`Running job immediately: ${jobName}`);
    job.status = 'RUNNING';
    
    try {
      await job.function();
      job.status = 'COMPLETED';
      job.lastRun = new Date();
      console.log(`Job ${jobName} completed successfully`);
      return { success: true, jobName };
    } catch (error) {
      job.status = 'FAILED';
      console.error(`Job ${jobName} failed:`, error);
      throw error;
    }
  }

  // Get status of all registered jobs
  getJobStatus() {
    const status = [];
    for (const [jobName, job] of this.jobs) {
      status.push({
        name: jobName,
        status: job.status,
        lastRun: job.lastRun,
        nextRun: job.nextRun,
        schedule: job.schedule
      });
    }
    return status;
  }
}

// Create singleton instance
const applicationEngine = new ApplicationEngine();

// =============================================================================
// Batch Job Definitions
// =============================================================================

// Job 1: Daily Attendance Summary
applicationEngine.registerJob(
  'DAILY_ATTENDANCE_SUMMARY',
  async () => {
    console.log('Running Daily Attendance Summary job...');
    // In production, this would:
    // 1. Query attendance records for yesterday
    // 2. Calculate attendance statistics per department
    // 3. Generate summary report
    // 4. Send email to HR managers
    // 5. Update dashboard metrics
    
    // Demo: Log the job execution
    console.log('Daily Attendance Summary completed');
  },
  '23:59' // Run at 11:59 PM daily
);

// Job 2: Monthly Payroll Processing
applicationEngine.registerJob(
  'MONTHLY_PAYROLL_PROCESSING',
  async () => {
    console.log('Running Monthly Payroll Processing job...');
    // In production, this would:
    // 1. Create new payroll period for the month
    // 2. Fetch all active employees
    // 3. Calculate salary components for each employee
    // 4. Apply deductions and taxes
    // 5. Generate payslips
    // 6. Update bank accounts with direct deposits
    
    console.log('Monthly Payroll Processing completed');
  },
  '00:00' // Run at midnight on the 1st of each month
);

// Job 3: Leave Balance Reset
applicationEngine.registerJob(
  'LEAVE_BALANCE_RESET',
  async () => {
    console.log('Running Leave Balance Reset job...');
    // In production, this would:
    // 1. Check if it's the start of a new year
    // 2. Reset or carry forward leave balances
    // 3. Update LEAVE_BALANCES table
    
    console.log('Leave Balance Reset completed');
  },
  '00:00' // Run at midnight on January 1st
);

// Job 4: Regulatory Report Generation
applicationEngine.registerJob(
  'REGULATORY_REPORT_GENERATION',
  async () => {
    console.log('Running Regulatory Report Generation job...');
    // In production, this would:
    // 1. Generate monthly PF deduction report
    // 2. Generate tax deduction report
    // 3. Generate labor welfare fund report
    // 4. Save reports to secure location
    // 5. Notify compliance team
    
    console.log('Regulatory Report Generation completed');
  },
  '01:00' // Run at 1:00 AM on the 1st of each month
);

// Job 5: Employee Anniversary Notifications
applicationEngine.registerJob(
  'EMPLOYEE_ANNIVERSARY_NOTIFICATIONS',
  async () => {
    console.log('Running Employee Anniversary Notifications job...');
    // In production, this would:
    // 1. Find employees with work anniversaries today
    // 2. Generate congratulatory emails
    // 3. Notify HR for recognition
    
    console.log('Employee Anniversary Notifications completed');
  },
  '08:00' // Run at 8:00 AM daily
);

// Job 6: Database Backup
applicationEngine.registerJob(
  'DATABASE_BACKUP',
  async () => {
    console.log('Running Database Backup job...');
    // In production, this would:
    // 1. Create a full database backup
    // 2. Compress the backup file
    // 3. Upload to secure storage
    // 4. Clean up old backups
    
    console.log('Database Backup completed');
  },
  '02:00' // Run at 2:00 AM daily
);

// Job 7: Performance Review Reminders
applicationEngine.registerJob(
  'PERFORMANCE_REVIEW_REMINDERS',
  async () => {
    console.log('Running Performance Review Reminders job...');
    // In production, this would:
    // 1. Find employees due for performance review
    // 2. Send reminder emails to managers
    // 3. Create calendar events
    
    console.log('Performance Review Reminders completed');
  },
  '09:00' // Run at 9:00 AM daily (weekdays only in production)
);

module.exports = applicationEngine;