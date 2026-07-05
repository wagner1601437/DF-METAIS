import { Router } from "express";
import { db, reopenDatabase, initDatabase } from "../db.js";
import { createBackup, getBackupPath, listBackups, restoreBackup, validateBackupFilename } from "../backup.js";
import { requireAuth, requireAdmin } from "../auth.js";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/", (_req, res) => {
  res.json(listBackups());
});

router.post("/", (_req, res) => {
  try {
    const backup = createBackup(db);
    res.status(201).json(backup);
  } catch (err) {
    console.error("Erro ao criar backup:", err);
    res.status(500).json({ error: err.message || "Erro ao criar backup" });
  }
});

router.get("/:filename/download", (req, res) => {
  try {
    const filename = validateBackupFilename(req.params.filename);
    const filePath = getBackupPath(filename);
    res.download(filePath, filename);
  } catch (err) {
    res.status(400).json({ error: err.message || "Erro ao baixar backup" });
  }
});

router.post("/:filename/restore", (req, res) => {
  try {
    const filename = validateBackupFilename(req.params.filename);
    restoreBackup(db, filename);
    reopenDatabase();
    initDatabase();
    res.json({ success: true, message: "Backup restaurado com sucesso" });
  } catch (err) {
    res.status(500).json({ error: err.message || "Erro ao restaurar backup" });
  }
});

export default router;
