const mysql = require('mysql2');
require('dotenv').config();

console.log('🔍 Inspecting Hospital Database Structure...\n');

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'D1V1ne@091125',
  database: process.env.DB_NAME || 'hospital_db',
  port: process.env.DB_PORT || 3306
});

connection.connect((err) => {
  if (err) {
    console.error('❌ Connection failed:', err.message);
    process.exit(1);
  }

  console.log('✅ Connected to existing database');
  
  // 1. List all tables
  connection.query('SHOW TABLES', (err, tables) => {
    if (err) {
      console.error('Error showing tables:', err.message);
      connection.end();
      process.exit(1);
    }

    console.log('\n📊 Tables in database:');
    tables.forEach((table, index) => {
      console.log(`   ${index + 1}. ${Object.values(table)[0]}`);
    });

    // 2. Inspect each table structure
    const tableNames = tables.map(row => Object.values(row)[0]);
    inspectTables(tableNames, 0);
  });
});

function inspectTables(tableNames, index) {
  if (index >= tableNames.length) {
    console.log('\n✨ Database inspection complete!');
    connection.end();
    return;
  }

  const tableName = tableNames[index];
  
  connection.query(`DESCRIBE ${tableName}`, (err, columns) => {
    if (err) {
      console.error(`Error describing ${tableName}:`, err.message);
    } else {
      console.log(`\n📋 Table: ${tableName}`);
      console.log('   Columns:');
      columns.forEach(col => {
        console.log(`     - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : ''} ${col.Key ? `[${col.Key}]` : ''}`);
      });
      
      // Get row count
      connection.query(`SELECT COUNT(*) as count FROM ${tableName}`, (err, countResult) => {
        if (!err) {
          console.log(`   Rows: ${countResult[0].count}`);
        }
        inspectTables(tableNames, index + 1);
      });
    }
  });
}