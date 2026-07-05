import express from "express";
import cors from "cors";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { initDatabase, uploadsDir } from "./db.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import backupRoutes from "./routes/backups.js";
import userRoutes from "./routes/users.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

initDatabase();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static(uploadsDir));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/backups", backupRoutes);
app.use("/api/users", userRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", modules: ["auth", "products", "backups", "users"] });
});

app.use("/api", (req, res) => {
  res.status(404).json({
    error: `Endpoint não encontrado: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Erro interno do servidor" });
});

app.listen(PORT, () => {
  console.log(`DF METAIS API rodando em http://localhost:${PORT}`);
  console.log("Rotas ativas: /api/auth, /api/products, /api/backups, /api/users");
});
