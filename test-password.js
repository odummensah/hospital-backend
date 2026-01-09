const mysql = require("mysql2");

console.log("Testing MySQL connection with different passwords...\n");

const configs = [
  { host: "localhost", user: "root", password: "D1V1ne@091125", database: "hospital_db" },
  { host: "localhost", user: "root", password: "", database: "hospital_db" },
  { host: "localhost", user: "root", password: "root", database: "hospital_db" },
  { host: "localhost", user: "root", password: "password", database: "hospital_db" }
];

async function testConnection(config, index) {
  return new Promise((resolve) => {
    console.log(`Test ${index + 1}: user="${config.user}", password="${config.password || "(empty)"}"`);
    
    const connection = mysql.createConnection(config);
    
    connection.connect((err) => {
      if (err) {
        console.log(`   ❌ Failed: ${err.message}\n`);
        resolve(false);
      } else {
        console.log(`   ✅ Success! Connected to MySQL\n`);
        console.log(`   💡 Use this in your .env file:`);
        console.log(`   DB_PASSWORD=${config.password}`);
        connection.end();
        resolve(true);
      }
    });
    
    setTimeout(() => {
      console.log(`   ⏱️  Timeout\n`);
      resolve(false);
    }, 3000);
  });
}

async function runTests() {
  for (let i = 0; i < configs.length; i++) {
    const success = await testConnection(configs[i], i);
    if (success) {
      break;
    }
  }
}

runTests();
