import { useCallback, useEffect, useState } from "react";
import { AppLayout } from "../components/layout/AppLayout";
import { useApp } from "../context/AppContext";
import { api, ApiError } from "../services/api";
import type { BackupFile } from "../types/backup";
import { formatDateTime, formatFileSize } from "../utils/format";

export default function BackupPage() {
  const { isAdmin, refreshProducts } = useApp();
  const [backups, setBackups] = useState<BackupFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadBackups = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getBackups();
      setBackups(data);
      setSelected((current) => current ?? data[0]?.filename ?? null);
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof ApiError ? err.message : "Erro ao carregar backups",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) loadBackups();
  }, [isAdmin, loadBackups]);

  if (!isAdmin) {
    return (
      <AppLayout title="Acesso negado" subtitle="Área restrita">
        <div className="max-w-lg mx-auto px-4 py-16 text-center glass-card rounded-2xl mt-8">
          <p className="text-df-silver/60">Esta área é exclusiva para administradores.</p>
        </div>
      </AppLayout>
    );
  }

  const handleCreateBackup = async () => {
    setCreating(true);
    setMessage(null);
    try {
      const backup = await api.createBackup();
      setBackups((current) => [backup, ...current.filter((item) => item.filename !== backup.filename)]);
      setSelected(backup.filename);
      setMessage({
        type: "success",
        text: `Backup criado com sucesso: ${backup.filename} (${formatFileSize(backup.size)})`,
      });
      await loadBackups();
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof ApiError ? err.message : "Erro ao criar backup",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleDownload = async (filename: string) => {
    try {
      await api.downloadBackup(filename);
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof ApiError ? err.message : "Erro ao baixar backup",
      });
    }
  };

  const handleRestore = async (filename: string) => {
    const confirmed = window.confirm(
      `Restaurar o backup "${filename}"?\n\nEsta ação substituirá todos os dados atuais do banco de dados.`
    );
    if (!confirmed) return;

    setRestoring(filename);
    setMessage(null);
    try {
      await api.restoreBackup(filename);
      setMessage({ type: "success", text: "Backup restaurado com sucesso." });
      await refreshProducts();
      await loadBackups();
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof ApiError ? err.message : "Erro ao restaurar backup",
      });
    } finally {
      setRestoring(null);
    }
  };

  return (
    <AppLayout title="Backup" subtitle="Gerenciar cópias de segurança do banco de dados">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {message && (
          <div
            className={`p-4 rounded-xl border text-sm ${
              message.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                : "bg-red-500/10 border-red-500/25 text-red-300"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="glass-card rounded-2xl p-6 opacity-0-start animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-semibold text-df-silver-light text-lg">
                Backup completo
              </h2>
              <p className="text-df-silver/50 text-sm mt-1">
                Gera uma cópia do banco de dados na pasta <code className="text-df-blue-glow/80">/backups</code>
              </p>
            </div>
            <button
              onClick={handleCreateBackup}
              disabled={creating}
              className="btn-primary rounded-xl py-3 px-5 text-sm font-semibold text-white shrink-0 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {creating ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Criando...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a2.25 2.25 0 01-2.25-2.25V6.75A2.25 2.25 0 016.75 4.5h10.5a2.25 2.25 0 012.25 2.25v10.5a2.25 2.25 0 01-2.25 2.25h-10.5z" />
                  </svg>
                  Criar Backup Agora
                </>
              )}
            </button>
          </div>
        </div>

        <div className="glass-card rounded-2xl overflow-hidden opacity-0-start animate-fade-in-up delay-100">
          <div className="p-5 sm:p-6 border-b border-df-silver/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-semibold text-df-silver-light text-lg">
                Backups disponíveis
              </h2>
              <p className="text-df-silver/50 text-sm mt-1">
                {backups.length} arquivo{backups.length !== 1 ? "s" : ""} encontrado{backups.length !== 1 ? "s" : ""}
              </p>
            </div>
            {selected && (
              <button
                onClick={() => handleRestore(selected)}
                disabled={restoring !== null}
                className="btn-secondary rounded-xl py-3 px-5 text-sm font-semibold shrink-0 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {restoring === selected ? "Restaurando..." : "Restaurar Backup"}
              </button>
            )}
          </div>

          {loading ? (
            <div className="p-10 text-center text-df-silver/50 text-sm">Carregando backups...</div>
          ) : backups.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-df-silver/50 text-sm">Nenhum backup encontrado.</p>
              <p className="text-df-silver/40 text-xs mt-2">Clique em &ldquo;Criar Backup Agora&rdquo; para gerar o primeiro.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table w-full">
                <thead>
                  <tr>
                    <th>Arquivo</th>
                    <th>Data</th>
                    <th>Tamanho</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {backups.map((backup) => (
                    <tr
                      key={backup.filename}
                      className={selected === backup.filename ? "bg-df-blue-bright/5" : ""}
                    >
                      <td>
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="backup"
                            checked={selected === backup.filename}
                            onChange={() => setSelected(backup.filename)}
                            className="text-df-blue-glow focus:ring-df-blue-glow/30"
                          />
                          <span className="font-mono text-xs text-df-silver-light">{backup.filename}</span>
                        </label>
                      </td>
                      <td className="text-sm text-df-silver/60">{formatDateTime(backup.createdAt)}</td>
                      <td className="text-sm text-df-silver/60 tabular-nums">{formatFileSize(backup.size)}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleDownload(backup.filename)}
                            className="p-2 rounded-lg text-df-silver/50 hover:text-df-blue-glow hover:bg-df-navy/40 transition-colors"
                            title="Baixar backup"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleRestore(backup.filename)}
                            disabled={restoring !== null}
                            className="p-2 rounded-lg text-df-silver/50 hover:text-amber-300 hover:bg-amber-500/10 transition-colors disabled:opacity-40"
                            title="Restaurar backup"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
