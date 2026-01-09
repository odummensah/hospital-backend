const mysql = require('mysql2');
require('dotenv').config();

console.log('📋 Creating Hospital Database Tables...\n');

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hospital_db',
  port: process.env.DB_PORT || 3306
});

connection.connect((err) => {
  if (err) {
    console.error('❌ Connection failed:', err.message);
    process.exit(1);
  }

  console.log('✅ Connected to XAMPP MySQL');

  // Create patients table only for now
  const createPatientsTable = `
    CREATE TABLE IF NOT EXISTS hms_patients (
      patient_id INT AUTO_INCREMENT PRIMARY KEY,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      date_of_birth DATE,
      gender ENUM('Male', 'Female', 'Other'),
      phone VARCHAR(20) NOT NULL UNIQUE,
      email VARCHAR(100),
      address TEXT,
      emergency_contact VARCHAR(20),
      blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
      medical_history TEXT,
      allergies TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  connection.query(createPatientsTable, (err) => {
    if (err) {
      console.error('❌ Failed to create patients table:', err.message);
      connection.end();
      process.exit(1);
    }

    console.log('✅ Created hms_patients table');
    
    // Insert sample patients
    const insertPatients = `
      INSERT IGNORE INTO hms_patients 
      (first_name, last_name, date_of_birth, gender, phone, email, blood_group) VALUES
      ('John', 'Doe', '1990-05-15', 'Male', '1234567890', 'john@email.com', 'A+'),
      ('Jane', 'Smith', '1988-08-22', 'Female', '0987654321', 'jane@email.com', 'B+'),
      ('Robert', 'Johnson', '1975-12-10', 'Male', '5551234567', 'robert@email.com', 'O+');
    `;

    connection.query(insertPatients, (err, result) => {
      if (err) {
        console.log('⚠️  Could not insert sample patients (maybe already exist)');
      } else {
        console.log(`✅ Inserted ${result.affectedRows} sample patients`);
      }
      
      console.log('\n✨ Database setup complete!');
      console.log('🚀 Next: Test patients API: http://localhost:5001/api/patients');
      connection.end();
    });
  });
});