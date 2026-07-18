const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Layer Imports
const FrontendRouter = require('./frontend/Navigation/routes');
const ApiRouter = require('./integration/REST/api-routes');
const SoapService = require('./integration/SOAP/soap-service');
const ApplicationEngine = require('./batch/application-engine');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/peopletools', express.static('frontend'));

// View Engine Setup
app.set('views', path.join(__dirname, 'frontend/Pages'));
app.set('view engine', 'ejs');

// Routes
app.use('/api', ApiRouter);
app.use('/', FrontendRouter);

// Initialize Services
const batch = ApplicationEngine;

// Database Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Employee Payroll & HR System for Bank running on port ${PORT}`);
  console.log(`Frontend: http://localhost:${PORT}`);
  console.log(`REST API: http://localhost:${PORT}/api`);
  console.log(`PeopleTools: http://localhost:${PORT}/peopletools`);
  batch.startScheduler();
});

module.exports = app;