const path = require('path');
const dotenv = require('dotenv');
const { Pool } = require('pg');


dotenv.config({ path: path.join(__dirname, '.env') });

const pool = new Pool({
    host: process.env.DB_HOST || process.env.db_host,
    port: Number(process.env.DB_PORT || process.env.db_port || 5432),
    database: process.env.DB_NAME || process.env.db_name,
    user: process.env.DB_USER || process.env.db_user,
    password: process.env.DB_PASSWORD || process.env.db_password
});

pool.on('error', (error) => {
    console.error('Koneksi PostgreSQL mengalami error:', error.message);
});

module.exports = pool;
