require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('./config/db');

const initSql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf-8');

pool.query(initSql)
  .then(() => {
    console.log('Database initialized successfully.');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error initializing database:', err);
    process.exit(1);
  });
