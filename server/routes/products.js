import { Router } from "express";
import multer from "multer";
import { randomUUID } from "crypto";
import { extname, join } from "path";
import { db, rowToProduct, uploadsDir } from "../db.js";
import { requireAuth, requireAdmin } from "../auth.js";

const router = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase() || ".jpg";
    cb(null, `${randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /\.(jpg|jpeg|png|webp|svg)$/i;
    if (allowed.test(extname(file.originalname)) || file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Formato de imagem inválido"));
    }
  },
});

router.get("/", (_req, res) => {
  const rows = db.prepare("SELECT * FROM products ORDER BY name ASC").all();
  res.json(rows.map(rowToProduct));
});

router.post("/upload", requireAuth, requireAdmin, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Nenhuma imagem enviada" });
  }
  res.json({ imageUrl: `/uploads/${req.file.filename}` });
});

router.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Produto não encontrado" });
  res.json(rowToProduct(row));
});

router.post("/", requireAuth, requireAdmin, (req, res) => {
  try {
    const product = createProductFromBody(req.body);
    db.prepare(`
      INSERT INTO products (
        id, code, name, category, image_url,
        price_cortineiro, price_consumidor,
        price_cortineiro_unit, price_consumidor_unit,
        has_meter_calculator, price_per_meter, available
      ) VALUES (
        @id, @code, @name, @category, @image_url,
        @price_cortineiro, @price_consumidor,
        @price_cortineiro_unit, @price_consumidor_unit,
        @has_meter_calculator, @price_per_meter, @available
      )
    `).run(product);

    const row = db.prepare("SELECT * FROM products WHERE id = ?").get(product.id);
    res.status(201).json(rowToProduct(row));
  } catch (err) {
    if (err.message?.includes("UNIQUE")) {
      return res.status(409).json({ error: "Código de produto já existe" });
    }
    res.status(400).json({ error: err.message || "Erro ao criar produto" });
  }
});

router.put("/:id", requireAuth, requireAdmin, (req, res) => {
  const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Produto não encontrado" });

  try {
    const product = createProductFromBody(req.body, req.params.id);
    db.prepare(`
      UPDATE products SET
        code = @code,
        name = @name,
        category = @category,
        image_url = @image_url,
        price_cortineiro = @price_cortineiro,
        price_consumidor = @price_consumidor,
        price_cortineiro_unit = @price_cortineiro_unit,
        price_consumidor_unit = @price_consumidor_unit,
        has_meter_calculator = @has_meter_calculator,
        price_per_meter = @price_per_meter,
        available = @available,
        updated_at = datetime('now')
      WHERE id = @id
    `).run(product);

    const row = db.prepare("SELECT * FROM products WHERE id = ?").get(product.id);
    res.json(rowToProduct(row));
  } catch (err) {
    if (err.message?.includes("UNIQUE")) {
      return res.status(409).json({ error: "Código de produto já existe" });
    }
    res.status(400).json({ error: err.message || "Erro ao atualizar produto" });
  }
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Produto não encontrado" });
  }
  res.json({ success: true });
});

function createProductFromBody(body, id) {
  const hasMeterCalculator = Boolean(body.hasMeterCalculator);
  const pricePerMeter = hasMeterCalculator
    ? Number(body.pricePerMeter ?? body.priceConsumidor)
    : null;

  return {
    id: id ?? randomUUID(),
    code: String(body.code ?? "").trim().toUpperCase(),
    name: String(body.name ?? "").trim(),
    category: String(body.category ?? "").trim(),
    image_url: String(body.imageUrl ?? "/products/varao.svg").trim(),
    price_cortineiro: Number(body.priceCortineiro),
    price_consumidor: Number(body.priceConsumidor),
    price_cortineiro_unit: body.priceCortineiroUnit || null,
    price_consumidor_unit: body.priceConsumidorUnit || null,
    has_meter_calculator: hasMeterCalculator ? 1 : 0,
    price_per_meter: pricePerMeter,
    available: body.available === false || body.available === 0 ? 0 : 1,
  };
}

export default router;
