import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "../components/layout/AppLayout";
import UserForm, { formToPayload } from "../components/admin/UserForm";
import { useApp } from "../context/AppContext";
import { api, ApiError } from "../services/api";
import {
  emptyUserForm,
  getRoleLabel,
  userToForm,
  type UserRecord,
} from "../types/user";

export default function UsersAdminPage() {
  const { isAdmin, user: currentUser } = useApp();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [form, setForm] = useState(emptyUserForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadUsers = async () => {
    const data = await api.getUsers();
    setUsers(data);
  };

  useEffect(() => {
    if (!isAdmin) return;
    loadUsers()
      .catch((err) => {
        alert(err instanceof ApiError ? err.message : "Erro ao carregar usuários");
      })
      .finally(() => setLoading(false));
  }, [isAdmin]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        getRoleLabel(u.role).toLowerCase().includes(q)
    );
  }, [users, search]);

  if (!isAdmin) {
    return (
      <AppLayout title="Acesso negado" subtitle="Área restrita">
        <div className="max-w-lg mx-auto px-4 py-16 text-center glass-card rounded-2xl mt-8">
          <p className="text-df-silver/60">Esta área é exclusiva para administradores.</p>
        </div>
      </AppLayout>
    );
  }

  const openCreate = () => {
    setEditingUser(null);
    setForm(emptyUserForm);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (user: UserRecord) => {
    setEditingUser(user);
    setForm(userToForm(user));
    setError(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingUser(null);
    setError(null);
  };

  const handleSubmit = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = formToPayload(form);
      if (editingUser) {
        await api.updateUser(editingUser.id, payload);
      } else {
        await api.createUser(payload);
      }
      await loadUsers();
      closeForm();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao salvar usuário");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user: UserRecord) => {
    if (!confirm(`Excluir "${user.name}"? Esta ação não pode ser desfeita.`)) return;

    setDeletingId(user.id);
    try {
      await api.deleteUser(user.id);
      await loadUsers();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Erro ao excluir usuário");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AppLayout title="Usuários" subtitle="Gerenciar acesso ao sistema">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, e-mail ou cargo..."
            className="input-glass rounded-xl py-3 px-4 text-sm w-full sm:max-w-xs"
          />
          <button
            onClick={openCreate}
            className="btn-primary rounded-xl py-3 px-5 text-sm font-semibold text-white shrink-0"
          >
            + Novo Usuário
          </button>
        </div>

        <div className="glass-card rounded-2xl overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-df-silver/50 text-sm">Carregando usuários...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table w-full">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>E-mail</th>
                    <th>Cargo</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-df-silver/40 text-sm">
                        Nenhum usuário encontrado
                      </td>
                    </tr>
                  ) : (
                    filtered.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <img
                              src={user.photoUrl || "/brand/df-metais-icon.png"}
                              alt=""
                              className="w-10 h-10 rounded-full object-cover bg-df-navy/60 border border-df-silver/10"
                            />
                            <span className="font-medium text-df-silver-light text-sm">{user.name}</span>
                            {user.id === currentUser?.id && (
                              <span className="text-[10px] uppercase tracking-wider text-df-blue-glow/70">
                                (você)
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="text-sm text-df-silver/70">{user.email}</td>
                        <td>
                          <span
                            className={`status-badge text-[10px] ${
                              user.role === "admin"
                                ? "bg-df-blue-bright/15 text-df-blue-glow border-df-blue-glow/25"
                                : "bg-df-silver/5 text-df-silver/60 border-df-silver/15"
                            }`}
                          >
                            {getRoleLabel(user.role)}
                          </span>
                        </td>
                        <td>
                          {user.active ? (
                            <span className="status-badge status-available text-[10px]">Ativo</span>
                          ) : (
                            <span className="status-badge status-unavailable text-[10px]">Inativo</span>
                          )}
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEdit(user)}
                              className="p-2 rounded-lg text-df-silver/50 hover:text-df-blue-glow hover:bg-df-navy/40 transition-colors"
                              title="Editar"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDelete(user)}
                              disabled={deletingId === user.id || user.id === currentUser?.id}
                              className="p-2 rounded-lg text-df-silver/50 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40"
                              title={user.id === currentUser?.id ? "Não é possível excluir sua conta" : "Excluir"}
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-df-navy/80 backdrop-blur-sm" onClick={closeForm} />
          <div className="relative glass-card rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <h2 className="font-display font-bold text-df-silver-light text-lg mb-6">
              {editingUser ? "Editar usuário" : "Novo usuário"}
            </h2>
            <UserForm
              form={form}
              onChange={setForm}
              onSubmit={handleSubmit}
              onCancel={closeForm}
              saving={saving}
              error={error}
              isEditing={Boolean(editingUser)}
            />
          </div>
        </div>
      )}
    </AppLayout>
  );
}
