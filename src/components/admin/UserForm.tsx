import { useState } from "react";
import { api } from "../../services/api";
import type { UserFormData } from "../../types/user";

export function formToPayload(form: UserFormData): Record<string, unknown> {
  return {
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim() || null,
    role: form.role,
    active: form.active,
    photoUrl: form.photoUrl.trim() || null,
    password: form.password,
    confirmPassword: form.confirmPassword,
  };
}

interface UserFormProps {
  form: UserFormData;
  onChange: (form: UserFormData) => void;
  onSubmit: () => void;
  onCancel: () => void;
  saving: boolean;
  error: string | null;
  isEditing: boolean;
}

export default function UserForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  saving,
  error,
  isEditing,
}: UserFormProps) {
  const [uploading, setUploading] = useState(false);

  const update = (partial: Partial<UserFormData>) => {
    onChange({ ...form, ...partial });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { photoUrl } = await api.uploadUserPhoto(file);
      update({ photoUrl });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erro ao enviar foto");
    } finally {
      setUploading(false);
    }
  };

  const photoPreview = form.photoUrl || "/brand/df-metais-icon.png";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-5"
    >
      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="form-label">Nome</label>
        <input
          value={form.name}
          onChange={(e) => update({ name: e.target.value })}
          placeholder="Nome completo"
          className="input-glass w-full rounded-xl py-3 px-4 text-sm"
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="form-label">E-mail</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update({ email: e.target.value })}
            placeholder="usuario@dfmetais.com.br"
            className="input-glass w-full rounded-xl py-3 px-4 text-sm"
            required
          />
        </div>
        <div>
          <label className="form-label">Telefone</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => update({ phone: e.target.value })}
            placeholder="(00) 00000-0000"
            className="input-glass w-full rounded-xl py-3 px-4 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="form-label">
            Senha {isEditing && <span className="text-df-silver/40 font-normal">(opcional)</span>}
          </label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => update({ password: e.target.value })}
            placeholder={isEditing ? "Deixe em branco para manter" : "Mínimo 6 caracteres"}
            className="input-glass w-full rounded-xl py-3 px-4 text-sm"
            required={!isEditing}
            minLength={isEditing ? undefined : 6}
          />
        </div>
        <div>
          <label className="form-label">Confirmar senha</label>
          <input
            type="password"
            value={form.confirmPassword}
            onChange={(e) => update({ confirmPassword: e.target.value })}
            placeholder="Repita a senha"
            className="input-glass w-full rounded-xl py-3 px-4 text-sm"
            required={!isEditing && Boolean(form.password)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="form-label">Cargo</label>
          <select
            value={form.role}
            onChange={(e) => update({ role: e.target.value as UserFormData["role"] })}
            className="input-glass w-full rounded-xl py-3 px-4 text-sm"
          >
            <option value="admin">Administrador</option>
            <option value="user">Funcionário</option>
          </select>
        </div>
        <div>
          <label className="form-label">Status</label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => update({ active: true })}
              className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-colors ${
                form.active
                  ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                  : "border-df-silver/10 text-df-silver/50 hover:border-df-silver/20"
              }`}
            >
              Ativo
            </button>
            <button
              type="button"
              onClick={() => update({ active: false })}
              className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-colors ${
                !form.active
                  ? "bg-red-500/15 border-red-500/30 text-red-300"
                  : "border-df-silver/10 text-df-silver/50 hover:border-df-silver/20"
              }`}
            >
              Inativo
            </button>
          </div>
        </div>
      </div>

      <div>
        <label className="form-label">Foto (opcional)</label>
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-df-navy/60 border border-df-silver/10 shrink-0">
            <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 space-y-2 w-full">
            <input
              value={form.photoUrl}
              onChange={(e) => update({ photoUrl: e.target.value })}
              placeholder="/uploads/foto.jpg ou URL"
              className="input-glass w-full rounded-xl py-3 px-4 text-sm"
            />
            <label className="btn-secondary inline-flex items-center gap-2 rounded-xl py-2.5 px-4 text-sm cursor-pointer">
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              {uploading ? "Enviando..." : "Enviar foto"}
            </label>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1 rounded-xl py-3 text-sm font-medium">
          Cancelar
        </button>
        <button type="submit" disabled={saving} className="btn-primary flex-1 rounded-xl py-3 text-sm font-semibold text-white disabled:opacity-60">
          {saving ? "Salvando..." : isEditing ? "Salvar alterações" : "Cadastrar usuário"}
        </button>
      </div>
    </form>
  );
}
