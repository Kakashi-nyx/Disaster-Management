const mysql = require('mysql2/promise');
require('dotenv').config({path: './backend/.env'});
async function run() {
  const pool = mysql.createPool({ host: 'localhost', user: 'dbms_usr', password: 'dbms_pass', database: 'disaster_management' });
  const [rows] = await pool.query(`SELECT SUM(o.deployed_members) as total_deployed 
            FROM Operates_on o
            JOIN LOCATION l ON o.location_id = l.location_id 
            WHERE l.disaster_id = 1`);
  console.log(rows);
  const [missingRows] = await pool.query(`SELECT COUNT(report_id) as total_found FROM MISSING_PERSON_REPORT WHERE disaster_id = 1 AND status = 'Found'`);
  console.log(missingRows);
  process.exit(0);
}
run();
