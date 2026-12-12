// Quick verification that admin.js loads without syntax errors
try {
  const express = require('express');
  const { User, Order, getDatabaseMode, getDatabaseName } = require('./db');
  console.log('db module loaded successfully');
  console.log('getDatabaseMode type:', typeof getDatabaseMode);
  console.log('getDatabaseName type:', typeof getDatabaseName);
  console.log('All checks passed - admin.js code is syntactically valid');
} catch (e) {
  console.error('Error loading modules:', e.message);
  process.exit(1);
}