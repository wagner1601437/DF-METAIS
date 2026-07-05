import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from "fs";
import { basename, join } from "path";
import { dbPath, backupsDir } from "./db.js";

const BACKUP_PATTERN = /^backup-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}\.db$/;

function pad(value) {
  return String(value).padStart(2, "0");
}

export function generateBackupFilename(date = new Date()) {
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}-${pad(date.getMinutes())}`;
  return `backup-${day}-${time}.db`;
}

export function validateBackupFilename(filename) {
  const safeName = basename(filename);
  if (!BACKUP_PATTERN.test(safeName)) {
    throw new Error("Arquivo de backup inválido");
  }
  return safeName;
}

export function getBackupPath(filename) {
  const safeName = validateBackupFilename(filename);
  return join(backupsDir, safeName);
}

export function listBackups() {
  if (!existsSync(backupsDir)) {
    mkdirSync(backupsDir, { recursive: true });
    return [];
  }

  return readdirSync(backupsDir)
    .filter((file) => BACKUP_PATTERN.test(file))
    .map((file) => {
      const filePath = join(backupsDir, file);
      const stats = statSync(filePath);
      return {
        filename: file,
        size: stats.size,
        createdAt: stats.mtime.toISOString(),
      };
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function createBackup(db) {
  if (!existsSync(backupsDir)) {
    mkdirSync(backupsDir, { recursive: true });
  }

  if (!existsSync(dbPath)) {
    throw new Error("Banco de dados não encontrado");
  }

  try {
    db.exec("PRAGMA wal_checkpoint(FULL)");
  } catch {
    // Ignora falha de checkpoint; a cópia ainda pode funcionar.
  }

  const filename = generateBackupFilename();
  let destination = join(backupsDir, filename);

  if (existsSync(destination)) {
    const fallback = generateBackupFilename(new Date(Date.now() + 1000));
    destination = join(backupsDir, fallback);
  }

  copyFileSync(dbPath, destination);

  const stats = statSync(destination);
  return {
    filename: basename(destination),
    size: stats.size,
    createdAt: stats.mtime.toISOString(),
  };
}

export function restoreBackup(db, filename) {
  const backupPath = getBackupPath(filename);

  if (!existsSync(backupPath)) {
    throw new Error("Backup não encontrado");
  }

  db.close();
  copyFileSync(backupPath, dbPath);

  for (const suffix of ["-wal", "-shm"]) {
    const sidecar = `${dbPath}${suffix}`;
    if (existsSync(sidecar)) {
      unlinkSync(sidecar);
    }
  }

  return true;
}
