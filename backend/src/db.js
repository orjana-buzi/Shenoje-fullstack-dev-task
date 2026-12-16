import pg from 'pg';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  // Show an error instead of waiting forever when the database hangs.
  connectionTimeoutMillis: 5_000,
  query_timeout: 10_000,
});

// Without this, a dropped idle connection crashes the API.
pool.on('error', (error) => console.error('Idle database connection failed:', error));

// Use parameterised queries only: query('SELECT * FROM users WHERE id = $1', [id])
export const query = (text, params) => pool.query(text, params);
