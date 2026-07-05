import { useState } from "react";
import type { Product } from "../../types/product";
import {
  CATEGORIES,
  CONSUMIDOR_UNITS,
  CORTINEIRO_UNITS,
} from "../../types/app";
import { api } from "../../services/api";

export interface ProductFormData {
  code: string;
  name: string;
  category: string;
  imageUrl: string;
  priceCortineiro: string;
  priceConsumidor: string;
  priceCortineiroUnit: string;
  priceConsumidorUnit: string;
  hasMeterCalculator: boolean;
  available: boolean;
}

export const emptyForm: ProductFormData = {
  code: "",
  name: "",
  category: "varao",
  imageUrl: "/products/varao.svg",
  priceCortineiro: "",
  priceConsumidor: "",
  priceCortineiroUnit: "",
  priceConsumidorUnit: "",
  hasMeterCalculator: false,
  available: true,
};

export function productToForm(product: Product): ProductFormData {
  return {
    code: product.code,
    name: product.name,
    category: product.category,
    imageUrl: product.imageUrl,
    priceCortineiro: String(product.priceCortineiro),
    priceConsumidor: String(product.priceConsumidor),
    priceCortineiroUnit: product.priceCortineiroUnit ?? "",
    priceConsumidorUnit: product.priceConsumidorUnit ?? "",
    hasMeterCalculator: Boolean(product.meterCalculator),
    available: product.available,
  };
}

export function formToPayload(form: ProductFormData): Record<string, unknown> {
  return {
    code: form.code,
    name: form.name,
    category: form.category,
    imageUrl: form.imageUrl,
    priceCortineiro: parseFloat(form.priceCortineiro.replace(",", ".")),
    priceConsumidor: parseFloat(form.priceConsumidor.replace(",", ".")),
    priceCortineiroUnit: form.priceCortineiroUnit || null,
    priceConsumidorUnit: form.priceConsumidorUnit || null,
    hasMeterCalculator: form.hasMeterCalculator,
    pricePerMeter: form.hasMeterCalculator
      ? parseFloat(form.priceConsumidor.replace(",", "."))
      : null,
    available: form.available,
  };
}

interface ProductFormProps {
  form: ProductFormData;
  onChange: (form: ProductFormData) => void;
  onSubmit: () => void;
  onCancel: () => void;
  saving: boolean;
  error: string | null;
  isEditing: boolean;
}

export default function ProductForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  saving,
  error,
  isEditing,
}: ProductFormProps) {
  const [uploading, setUploading] = useState(false);

  const update = (partial: Partial<ProductFormData>) => {
    onChange({ ...form, ...partial });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { imageUrl } = await api.uploadImage(file);
      update({ imageUrl });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erro ao enviar imagem");
    } finally {
      setUploading(false);
    }
  };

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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="form-label">Código</label>
          <input
            value={form.code}
            onChange={(e) => update({ code: e.target.value.toUpperCase() })}
            placeholder="DF-0000"
            className="input-glass w-full rounded-xl py-3 px-4 text-sm"
            required
          />
        </div>
        <div>
          <label className="form-label">Categoria</label>
          <select
            value={form.category}
            onChange={(e) => update({ category: e.target.value })}
            className="input-glass w-full rounded-xl py-3 px-4 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="form-label">Nome do produto</label>
        <input
          value={form.name}
          onChange={(e) => update({ name: e.target.value })}
          placeholder="Nome completo do produto"
          className="input-glass w-full rounded-xl py-3 px-4 text-sm"
          required
        />
      </div>

      <div>
        <label className="form-label">Foto do produto</label>
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          <div className="w-24 h-24 rounded-xl overflow-hidden bg-df-navy/60 border border-df-silver/10 shrink-0">
            <img src={form.imageUrl} alt="Preview" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 space-y-2 w-full">
            <input
              value={form.imageUrl}
              onChange={(e) => update({ imageUrl: e.target.value })}
              placeholder="/products/varao.svg ou URL"
              className="input-glass w-full rounded-xl py-3 px-4 text-sm"
            />
            <label className="btn-secondary inline-flex items-center gap-2 rounded-xl py-2.5 px-4 text-sm cursor-pointer">
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              {uploading ? "Enviando..." : "Enviar imagem"}
            </label>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="form-label">Preço cortineiro (R$)</label>
          <input
            type="text"
            inputMode="decimal"
            value={form.priceCortineiro}
            onChange={(e) => update({ priceCortineiro: e.target.value })}
            placeholder="0,00"
            className="input-glass w-full rounded-xl py-3 px-4 text-sm"
            required
          />
          <select
            value={form.priceCortineiroUnit}
            onChange={(e) => update({ priceCortineiroUnit: e.target.value })}
            className="input-glass w-full rounded-xl py-2.5 px-4 text-xs mt-2"
          >
            {CORTINEIRO_UNITS.map((u) => (
              <option key={u.value} value={u.value}>{u.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label">Preço consumidor final (R$)</label>
          <input
            type="text"
            inputMode="decimal"
            value={form.priceConsumidor}
            onChange={(e) => update({ priceConsumidor: e.target.value })}
            placeholder="0,00"
            className="input-glass w-full rounded-xl py-3 px-4 text-sm"
            required
          />
          <select
            value={form.priceConsumidorUnit}
            onChange={(e) => update({ priceConsumidorUnit: e.target.value })}
            className="input-glass w-full rounded-xl py-2.5 px-4 text-xs mt-2"
          >
            {CONSUMIDOR_UNITS.map((u) => (
              <option key={u.value} value={u.value}>{u.label}</option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-center gap-3 cursor-pointer group">
        <input
          type="checkbox"
          checked={form.hasMeterCalculator}
          onChange={(e) => update({ hasMeterCalculator: e.target.checked, priceConsumidorUnit: e.target.checked ? "por metro" : form.priceConsumidorUnit })}
          className="w-4 h-4 rounded border-df-silver/20 bg-df-navy/50 text-df-blue-glow"
        />
        <span className="text-sm text-df-silver/70 group-hover:text-df-silver-light">
          Habilitar calculadora de metragem (usa preço consumidor por metro)
        </span>
      </label>

      <div>
        <label className="form-label">Disponibilidade</label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => update({ available: true })}
            className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-colors ${
              form.available
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                : "border-df-silver/10 text-df-silver/50 hover:border-df-silver/20"
            }`}
          >
            Disponível
          </button>
          <button
            type="button"
            onClick={() => update({ available: false })}
            className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-colors ${
              !form.available
                ? "bg-red-500/15 border-red-500/30 text-red-300"
                : "border-df-silver/10 text-df-silver/50 hover:border-df-silver/20"
            }`}
          >
            Indisponível no momento
          </button>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1 rounded-xl py-3 text-sm font-medium">
          Cancelar
        </button>
        <button type="submit" disabled={saving} className="btn-primary flex-1 rounded-xl py-3 text-sm font-semibold text-white disabled:opacity-60">
          {saving ? "Salvando..." : isEditing ? "Salvar alterações" : "Adicionar produto"}
        </button>
      </div>
    </form>
  );
}
