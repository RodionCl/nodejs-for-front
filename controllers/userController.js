import * as userService from "../services/userService.js";

export async function listUsers(req, res) {
  try {
    const users = await userService.listUsers();
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
}

export async function getUserById(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(404).json({ error: "user not found" });
  }
  try {
    const user = await userService.getUserById(id);
    if (!user) {
      return res.status(404).json({ error: "user not found" });
    }
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
}

export async function createUser(req, res) {
  const username = req.body?.username;
  if (typeof username !== "string" || username.trim() === "") {
    return res.status(400).json({ error: "username is required" });
  }
  try {
    const user = await userService.createUser(username);
    res.status(201).json(user);
  } catch (err) {
    if (err?.code === "SQLITE_CONSTRAINT") {
      return res.status(409).json({ error: "username already taken" });
    }
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
}
