const mysql = require('mysql2');
require('dotenv').config();

console.log('🔗 Connecting to XAMPP MySQL...');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hospital_db',
  port: process.env.DB_PORT || 3306
});

const promisePool = pool.promise();

module.exports = promisePool;
