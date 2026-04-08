const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  database: process.env.PGDATABASE || 'ai_tutor',
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(1);
});
// export the query function and the pool
module.exports = {
  // query the database
  // text is the SQL query
  // params is the parameters for the query
  // return the result of the query
  // pool is the pool of connections to the database
  // the query function is used to query the database
  query: (text, params) => pool.query(text, params),
  pool,
};

