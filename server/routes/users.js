import { Router } from "express";
import multer from "multer";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { extname } from "path";
import { db, rowToUser, uploadsDir } from "../db.js";
import { requireAuth, requireAdmin } from "../auth.js";

const router = Router();
router.use(requireAuth, requireAdmin);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase() || ".jpg";
    cb(null, `user-${randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Formato de imagem inválido"));
  },
});

router.get("/", (_req, res) => {
  const rows = db.prepare("SELECT * FROM users ORDER BY name ASC").all();
  res.json(rows.map(rowToUser));
});

router.post("/upload", upload.single("photo"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Nenhuma foto enviada" });
  }
  res.json({ photoUrl: `/uploads/${req.file.filename}` });
});

router.post("/", (req, res) => {
  try {
    const payload = validateUserBody(req.body, { requirePassword: true });
    const id = randomUUID();
    const passwordHash = bcrypt.hashSync(payload.password, 10);

    db.prepare(`
      INSERT INTO users (id, email, password, name, role, phone, active, photo_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      payload.email,
      passwordHash,
      payload.name,
      payload.role,
      payload.phone,
      payload.active,
      payload.photoUrl
    );

    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    res.status(201).json(rowToUser(row));
  } catch (err) {
    if (err.message?.includes("UNIQUE")) {
      return res.status(409).json({ error: "E-mail já cadastrado" });
    }
    res.status(400).json({ error: err.message || "Erro ao criar usuário" });
  }
});

router.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Usuário não encontrado" });
  res.json(rowToUser(row));
});

router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Usuário não encontrado" });

  try {
    const payload = validateUserBody(req.body, { requirePassword: false });
    const passwordHash = payload.password
      ? bcrypt.hashSync(payload.password, 10)
      : existing.password;

    if (existing.role === "admin" && payload.role !== "admin") {
      const adminCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get().count;
      if (adminCount <= 1) {
        return res.status(400).json({ error: "Não é possível remover o último administrador" });
      }
    }

    db.prepare(`
      UPDATE users SET
        email = ?,
        password = ?,
        name = ?,
        role = ?,
        phone = ?,
        active = ?,
        photo_url = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(
      payload.email,
      passwordHash,
      payload.name,
      payload.role,
      payload.phone,
      payload.active,
      payload.photoUrl,
      req.params.id
    );

    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    res.json(rowToUser(row));
  } catch (err) {
    if (err.message?.includes("UNIQUE")) {
      return res.status(409).json({ error: "E-mail já cadastrado" });
    }
    res.status(400).json({ error: err.message || "Erro ao atualizar usuário" });
  }
});

router.delete("/:id", (req, res) => {
  if (req.params.id === req.user.userId) {
    return res.status(400).json({ error: "Você não pode excluir sua própria conta" });
  }

  const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Usuário não encontrado" });

  if (existing.role === "admin") {
    const adminCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get().count;
    if (adminCount <= 1) {
      return res.status(400).json({ error: "Não é possível excluir o último administrador" });
    }
  }

  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

function validateUserBody(body, { requirePassword }) {
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const phone = String(body.phone ?? "").trim() || null;
  const role = body.role === "admin" ? "admin" : "user";
  const active = body.active === false || body.active === 0 ? 0 : 1;
  const photoUrl = String(body.photoUrl ?? "").trim() || null;
  const password = String(body.password ?? "");
  const confirmPassword = String(body.confirmPassword ?? body.password ?? "");

  if (!name) throw new Error("Nome é obrigatório");
  if (!email) throw new Error("E-mail é obrigatório");
  if (!email.includes("@")) throw new Error("E-mail inválido");

  if (requirePassword) {
    if (!password) throw new Error("Senha é obrigatória");
    if (password.length < 6) throw new Error("Senha deve ter no mínimo 6 caracteres");
  } else if (password && password.length < 6) {
    throw new Error("Senha deve ter no mínimo 6 caracteres");
  }

  if (password && password !== confirmPassword) {
    throw new Error("Senhas não conferem");
  }

  return {
    name,
    email,
    phone,
    role,
    active,
    photoUrl,
    password: password || null,
  };
}

export default router;
