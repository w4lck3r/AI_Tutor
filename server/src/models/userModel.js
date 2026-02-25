const db = require('../config/db');

async function createUser({ name, email, passwordHash, role = 'student' }) {
  const result = await db.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at`,
    [name, email, passwordHash, role],
  );
  return result.rows[0];
}

async function findByEmail(email) {
  const result = await db.query(
    'SELECT id, name, email, password, role, created_at FROM users WHERE email = $1',
    [email],
  );
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await db.query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
    [id],
  );
  return result.rows[0] || null;
}

async function listStudents() {
  const result = await db.query(
    'SELECT id, name, email, role, created_at FROM users WHERE role = $1 ORDER BY id',
    ['student'],
  );
  return result.rows;
}

module.exports = {
  createUser,
  findByEmail,
  findById,
  listStudents,
};

