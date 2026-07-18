const soap = require('soap');
const fs = require('fs');
const path = require('path');

// SOAP Service Definition for Integration Broker
class SoapService {
  constructor() {
    this.wsdlPath = path.join(__dirname, 'hr-payroll-service.wsdl');
    this.service = null;
  }

  // Define the WSDL for the SOAP service
  getWsdl() {
    return fs.readFileSync(this.wsdlPath, 'utf8');
  }

  // Start SOAP server
  async startServer(port = 3001) {
    const xml = this.getWsdl();
    this.service = {
      HRPayrollService: {
        HRPayrollPort: {
          GetEmployee: (args, callback) => {
            // SOAP method to get employee details
            const { empId } = args;
            // This would integrate with the database layer
            callback({ 
              success: true, 
              employeeId: empId,
              message: `Employee ${empId} details retrieved` 
            });
          },
          ProcessPayroll: (args, callback) => {
            // SOAP method to process payroll
            const { periodId } = args;
            callback({ 
              success: true, 
              periodId: periodId,
              message: `Payroll processing initiated for period ${periodId}` 
            });
          },
          SubmitLeaveRequest: (args, callback) => {
            // SOAP method to submit leave
            const { empId, leaveType, startDate, endDate } = args;
            callback({ 
              success: true, 
              leaveRequestId: 'LR' + Date.now(),
              message: `Leave request submitted for employee ${empId}` 
            });
          }
        }
      }
    };

    const server = soap.listen(port, '/ws/hr-payroll', this.service, xml);
    console.log(`SOAP Integration Broker Service running on http://localhost:${port}/ws/hr-payroll`);
    return server;
  }

  // Client method to call external SOAP services
  async callExternalService(wsdlUrl, method, args) {
    return new Promise((resolve, reject) => {
      soap.createClient(wsdlUrl, (err, client) => {
        if (err) {
          reject(err);
          return;
        }

        client[method](args, (err, result) => {
          if (err) {
            reject(err);
            return;
          }
          resolve(result);
        });
      });
    });
  }
}

module.exports = new SoapService();