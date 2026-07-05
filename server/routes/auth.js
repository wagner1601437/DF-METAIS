import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, rowToUser } from "../db.js";
import { createSession, deleteSession, requireAuth } from "../auth.js";

const router = Router();

function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

function verifyPassword(plainPassword, storedPassword) {
  if (!storedPassword || typeof storedPassword !== "string") {
    return false;
  }

  if (!storedPassword.startsWith("$2")) {
    return storedPassword === plainPassword;
  }

  try {
    return bcrypt.compareSync(plainPassword, storedPassword);
  } catch {
    return false;
  }
}

function upgradePasswordHash(userId, plainPassword) {
  const passwordHash = bcrypt.hashSync(plainPassword, 10);
  db.prepare("UPDATE users SET password = ?, updated_at = datetime('now') WHERE id = ?").run(
    passwordHash,
    userId
  );
}

router.post("/login", (req, res) => {
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password ?? "");

  if (!email || !password) {
    return res.status(400).json({ error: "E-mail e senha são obrigatórios" });
  }

  const user = db.prepare("SELECT * FROM users WHERE LOWER(email) = ?").get(email);

  if (!user) {
    return res.status(401).json({ error: "E-mail ou senha inválidos" });
  }

  if (!verifyPassword(password, user.password)) {
    return res.status(401).json({ error: "E-mail ou senha inválidos" });
  }

  if (user.password && !user.password.startsWith("$2")) {
    upgradePasswordHash(user.id, password);
  }

  if (user.active === 0) {
    return res.status(403).json({ error: "Usuário inativo. Contate o administrador." });
  }

  const token = createSession(user);

  res.json({
    token,
    user: rowToUser(user),
  });
});

router.post("/logout", requireAuth, (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  deleteSession(token);
  res.json({ success: true });
});

router.get("/me", requireAuth, (req, res) => {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.userId);
  if (!row) {
    return res.status(404).json({ error: "Usuário não encontrado" });
  }
  res.json({ user: rowToUser(row) });
});

export default router;
