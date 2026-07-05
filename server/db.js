import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { existsSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const dbPath = join(__dirname, "df-metais.db");
const uploadsDir = join(__dirname, "..", "public", "uploads");
export const backupsDir = join(__dirname, "..", "backups");

if (!existsSync(uploadsDir)) {
  mkdirSync(uploadsDir, { recursive: true });
}

if (!existsSync(backupsDir)) {
  mkdirSync(backupsDir, { recursive: true });
}

export let db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL");

export function reopenDatabase() {
  db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL");
}

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      phone TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      photo_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      image_url TEXT NOT NULL,
      price_cortineiro REAL NOT NULL,
      price_consumidor REAL NOT NULL,
      price_cortineiro_unit TEXT,
      price_consumidor_unit TEXT,
      has_meter_calculator INTEGER NOT NULL DEFAULT 0,
      price_per_meter REAL,
      available INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  migrateUsersTable();
  seedDatabase();
}

function migrateUsersTable() {
  const columns = db.prepare("PRAGMA table_info(users)").all().map((col) => col.name);

  if (!columns.includes("phone")) {
    db.exec("ALTER TABLE users ADD COLUMN phone TEXT");
  }
  if (!columns.includes("active")) {
    db.exec("ALTER TABLE users ADD COLUMN active INTEGER NOT NULL DEFAULT 1");
  }
  if (!columns.includes("photo_url")) {
    db.exec("ALTER TABLE users ADD COLUMN photo_url TEXT");
  }
  if (!columns.includes("updated_at")) {
    db.exec("ALTER TABLE users ADD COLUMN updated_at TEXT");
    db.exec("UPDATE users SET updated_at = COALESCE(created_at, datetime('now'))");
  }
}

function seedDatabase() {
  ensureDefaultAdmin();
  ensureDemoUser();

  const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get().count;
  if (productCount === 0) {
    const seedProducts = [
      ["1", "DF-1001", "Varão Decorativo 19mm 3m", "varao", "/products/varao.svg", 89.9, 129.9, null, null, 0, null, 1],
      ["2", "DF-1002", "Varão Decorativo 25mm 3m", "varao", "/products/varao.svg", 109.9, 159.9, null, null, 0, null, 1],
      ["3", "DF-2001", "Suporte de Teto Giratório", "suporte", "/products/suporte.svg", 34.5, 52.9, null, null, 0, null, 1],
      ["4", "DF-2002", "Suporte de Parede Duplo", "suporte", "/products/suporte.svg", 28.9, 44.9, null, null, 0, null, 0],
      ["5", "DF-3001", "Ponteira Decorativa Cristal", "ponteira", "/products/ponteira.svg", 18.9, 29.9, null, null, 0, null, 1],
      ["6", "DF-3002", "Ponteira Esfera Niquelada", "ponteira", "/products/ponteira.svg", 14.5, 22.9, null, null, 0, null, 1],
      ["7", "DF-4001", "Argola com Garras 60mm", "argola", "/products/argola.svg", 6.9, 11.9, null, null, 0, null, 1],
      ["8", "DF-4002", "Argola com Garras 80mm", "argola", "/products/argola.svg", 8.5, 14.9, null, null, 0, null, 0],
      ["9", "DF-5001", "Trilho Rolo Alumínio 2m", "trilho", "/products/trilho.svg", 74.9, 109.9, null, null, 0, null, 1],
      ["10", "DF-5002", "Trilho Duplo Alongado", "trilho", "/products/trilho.svg", 98.0, 25.0, "por barra", "por metro", 1, 25.0, 1],
      ["11", "DF-6001", "Presilha Plástica Transparente", "presilha", "/products/presilha.svg", 2.4, 4.9, null, null, 0, null, 1],
      ["12", "DF-7001", "Terminal para Trilho Duplo", "terminal", "/products/terminal.svg", 12.9, 19.9, null, null, 0, null, 0],
    ];

    const insert = db.prepare(`
      INSERT INTO products (
        id, code, name, category, image_url,
        price_cortineiro, price_consumidor,
        price_cortineiro_unit, price_consumidor_unit,
        has_meter_calculator, price_per_meter, available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of seedProducts) {
      insert.run(...p);
    }
  }
}

const DEFAULT_ADMIN_EMAIL = "admin@dfmetais.com.br";
const DEFAULT_ADMIN_PASSWORD = "admin123";
const DEMO_USER_EMAIL = "usuario@dfmetais.com.br";

function ensureDefaultAdmin() {
  const passwordHash = bcrypt.hashSync(DEFAULT_ADMIN_PASSWORD, 10);
  const existing = db
    .prepare("SELECT id FROM users WHERE LOWER(email) = ?")
    .get(DEFAULT_ADMIN_EMAIL.toLowerCase());

  if (existing) {
    db.prepare(`
      UPDATE users SET
        email = ?,
        password = ?,
        name = ?,
        role = 'admin',
        active = 1,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(DEFAULT_ADMIN_EMAIL, passwordHash, "Administrador", existing.id);
  } else {
    db.prepare(`
      INSERT INTO users (id, email, password, name, role, phone, active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      randomUUID(),
      DEFAULT_ADMIN_EMAIL,
      passwordHash,
      "Administrador",
      "admin",
      null,
      1
    );
  }

  const admin = db.prepare("SELECT password FROM users WHERE email = ?").get(DEFAULT_ADMIN_EMAIL);
  if (!admin || !bcrypt.compareSync(DEFAULT_ADMIN_PASSWORD, admin.password)) {
    console.error("ERRO: não foi possível validar o usuário administrador padrão.");
    return;
  }

  console.log("Usuário administrador criado ou atualizado com sucesso");
}

function ensureDemoUser() {
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(DEMO_USER_EMAIL);
  if (existing) return;

  const passwordHash = bcrypt.hashSync("user123", 10);
  db.prepare(`
    INSERT INTO users (id, email, password, name, role, phone, active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    randomUUID(),
    DEMO_USER_EMAIL,
    passwordHash,
    "Funcionário Demo",
    "user",
    null,
    1
  );
}

export function rowToProduct(row) {
  const product = {
    id: row.id,
    code: row.code,
    name: row.name,
    category: row.category,
    imageUrl: row.image_url,
    priceCortineiro: row.price_cortineiro,
    priceConsumidor: row.price_consumidor,
    available: row.available === 1,
  };

  if (row.price_cortineiro_unit) product.priceCortineiroUnit = row.price_cortineiro_unit;
  if (row.price_consumidor_unit) product.priceConsumidorUnit = row.price_consumidor_unit;
  if (row.has_meter_calculator === 1) {
    product.meterCalculator = { pricePerMeter: row.price_per_meter ?? row.price_consumidor };
  }

  return product;
}

export function rowToUser(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone ?? null,
    role: row.role,
    active: row.active !== 0,
    photoUrl: row.photo_url ?? null,
    createdAt: row.created_at,
  };
}

export { uploadsDir };
