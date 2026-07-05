import { randomUUID } from "crypto";

const sessions = new Map();

export function createSession(user) {
  const token = randomUUID();
  sessions.set(token, {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: Date.now(),
  });
  return token;
}

export function getSession(token) {
  if (!token) return null;
  return sessions.get(token) ?? null;
}

export function deleteSession(token) {
  sessions.delete(token);
}

export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const session = getSession(token);
  if (!session) {
    return res.status(401).json({ error: "Não autenticado" });
  }
  req.user = session;
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ error: "Acesso restrito a administradores" });
  }
  next();
}
