const db = require('../config/db');

async function getAllUsers() {
  const result = await db.query('SELECT id, name, email, created_at FROM users ORDER BY id');
  return result.rows;
}

async function getUserById(id) {
  const result = await db.query('SELECT id, name, email, created_at FROM users WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function createUser({ name, email }) {
  const result = await db.query(
    'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email, created_at',
    [name, email],
  );
  return result.rows[0];
}

async function updateUser(id, { name, email }) {
  const result = await db.query(
    'UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING id, name, email, created_at',
    [name, email, id],
  );
  return result.rows[0] || null;
}

async function deleteUser(id) {
  const result = await db.query('DELETE FROM users WHERE id = $1', [id]);
  return result.rowCount > 0;
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};

