// import mysql from 'mysql2';
// import dotenv from 'dotenv';

// dotenv.config();

// // database1: forex_app
// const mainDB = mysql.createPool({
//   host: process.env.DB_HOST || 'localhost',
//   user: process.env.DB_USER || 'root',
//   password: process.env.DB_PASSWORD || '',
//   database: 'forex_app',
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0
// });

// // database2: forex_lowest_prices
// const lowestPriceDB = mysql.createPool({
//   host: process.env.DB_HOST || 'localhost',
//   user: process.env.DB_USER || 'root',
//   password: process.env.DB_PASSWORD || '',
//   database: 'forex_lowest_prices',
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0
// });

// // Test connection
// mainDB.getConnection((err, connection) => {
//   if (err) {
//     console.error('Database 1 connection failed:', err.message);
//   } else {
//     console.log('Connected to forex_app database');
//     connection.release();
//   }
// });

// lowestPriceDB.getConnection((err, connection) => {
//   if (err) {
//     console.error('Database 2 connection failed:', err.message);
//   } else {
//     console.log('Connected to forex_lowest_prices database');
//     connection.release();
//   }
// });

// export { mainDB, lowestPriceDB };


import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

// TiDB Cloud connection details
const mainDB = mysql.createPool({
  host: process.env.TIDB_HOST || 'gateway01.us-east-1.prod.aws.tidbcloud.com',
  user: process.env.TIDB_USER || 'root',
  password: process.env.TIDB_PASSWORD || '',
  database: process.env.TIDB_DATABASE || 'test',
  port: process.env.TIDB_PORT || 4000,
  ssl: {
    rejectUnauthorized: false
  },
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Single database use karo (TiDB mein separate databases ki zaroorat nahi)
const lowestPriceDB = mainDB;

// Test connection
mainDB.getConnection((err, connection) => {
  if (err) {
    console.error('❌ TiDB connection failed:', err.message);
  } else {
    console.log('✅ Connected to TiDB Cloud database');
    connection.release();
  }
});

export { mainDB, lowestPriceDB };