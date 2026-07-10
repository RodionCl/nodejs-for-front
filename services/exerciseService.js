import { getDb } from "../db/database.js";

function userNotFoundError() {
  const err = new Error("user not found");
  err.code = "USER_NOT_FOUND";
  return err;
}

export async function createExercise(userId, input) {
  const db = await getDb();
  const { description, duration, date } = input;
  const { lastID, changes } = await db.run(
    `INSERT INTO exercises (user_id, description, duration, date)
     SELECT ?, ?, ?, ?
     WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)`,
    userId,
    description,
    duration,
    date,
    userId,
  );
  if (changes === 0) {
    throw userNotFoundError();
  }
  return {
    userId,
    exerciseId: lastID,
    duration,
    description,
    date,
  };
}

export async function getExerciseLogForUser(userId, filters) {
  const db = await getDb();
  const { from, to, limit } = filters;

  const where = ["user_id = ?"];
  const params = [userId];
  if (from !== undefined) {
    where.push("date >= ?");
    params.push(from);
  }
  if (to !== undefined) {
    where.push("date <= ?");
    params.push(to);
  }
  const whereSql = where.join(" AND ");

  const countRow = await db.get(
    `SELECT COUNT(*) AS n FROM exercises WHERE ${whereSql}`,
    ...params,
  );
  const count = Number(countRow?.n ?? 0);

  let listSql = `SELECT id, description, duration, date FROM exercises WHERE ${whereSql} ORDER BY date ASC, id ASC`;
  const listParams = [...params];
  if (limit !== undefined && Number.isInteger(limit) && limit > 0) {
    listSql += " LIMIT ?";
    listParams.push(limit);
  }
  const logs = await db.all(listSql, ...listParams);
  return { logs, count };
}
