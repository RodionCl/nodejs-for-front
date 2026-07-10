import { getDb } from "../db/database.js";

export async function createUser(username) {
  const db = await getDb();
  const trimmed = username.trim();
  const { lastID } = await db.run(
    "INSERT INTO users (username) VALUES (?)",
    trimmed,
  );
  return { id: lastID, username: trimmed };
}

export async function listUsers() {
  const db = await getDb();
  return db.all("SELECT id, username FROM users ORDER BY id");
}

export async function getUserById(id) {
  const db = await getDb();
  return db.get("SELECT id, username FROM users WHERE id = ?", id);
}
