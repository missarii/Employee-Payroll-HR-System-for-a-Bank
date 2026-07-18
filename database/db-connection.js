const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'bank_hr_payroll.db');

class Database {
  constructor() {
    this.db = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(DB_PATH, (err) => {
        if (err) {
          console.error('Database connection failed:', err.message);
          reject(err);
          return;
        }
        console.log('Connected to Oracle Database (SQLite simulation)');
        resolve(this.db);
      });
    });
  }

  getConnection() {
    if (!this.db) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.db;
  }

  close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            console.error('Failed to close database:', err.message);
            reject(err);
            return;
          }
          console.log('Database connection closed');
          this.db = null;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  // Helper method for running queries with promises
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          console.error('Query execution failed:', err.message);
          reject(err);
          return;
        }
        resolve({ 
          lastID: this.lastID, 
          changes: this.changes 
        });
      });
    });
  }

  // Helper method for getting a single row
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          console.error('Query execution failed:', err.message);
          reject(err);
          return;
        }
        resolve(row);
      });
    });
  }

  // Helper method for getting all rows
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          console.error('Query execution failed:', err.message);
          reject(err);
          return;
        }
        resolve(rows);
      });
    });
  }
}

const database = new Database();

module.exports = database;