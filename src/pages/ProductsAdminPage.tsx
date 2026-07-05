import { useMemo, useState } from "react";
import { AppLayout } from "../components/layout/AppLayout";
import ProductForm, {
  emptyForm,
  formToPayload,
  productToForm,
  type ProductFormData,
} from "../components/admin/ProductForm";
import { useApp } from "../context/AppContext";
import { api, ApiError } from "../services/api";
import type { Product } from "../types/product";
import { formatCurrency } from "../utils/format";
import { getCategoryLabel } from "../types/app";

export default function ProductsAdminPage() {
  const { products, refreshProducts, isAdmin } = useApp();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)
    );
  }, [products, search]);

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
    setEditingProduct(null);
    setForm(emptyForm);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setForm(productToForm(product));
    setError(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingProduct(null);
    setError(null);
  };

  const handleSubmit = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = formToPayload(form);
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
      } else {
        await api.createProduct(payload);
      }
      await refreshProducts();
      closeForm();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao salvar produto");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Excluir "${product.name}"? Esta ação não pode ser desfeita.`)) return;

    setDeletingId(product.id);
    try {
      await api.deleteProduct(product.id);
      await refreshProducts();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Erro ao excluir produto");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AppLayout title="Produtos" subtitle="Gerenciar catálogo de produtos">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar produto..."
            className="input-glass rounded-xl py-3 px-4 text-sm w-full sm:max-w-xs"
          />
          <button onClick={openCreate} className="btn-primary rounded-xl py-3 px-5 text-sm font-semibold text-white shrink-0">
            + Novo produto
          </button>
        </div>

        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="admin-table w-full">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Código</th>
                  <th>Categoria</th>
                  <th>Cortineiro</th>
                  <th>Consumidor</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <img src={product.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover bg-df-navy/60" />
                        <span className="font-medium text-df-silver-light text-sm">{product.name}</span>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-df-blue-glow/80">{product.code}</td>
                    <td className="text-sm text-df-silver/60">{getCategoryLabel(product.category)}</td>
                    <td className="text-sm tabular-nums">
                      {formatCurrency(product.priceCortineiro)}
                      {product.priceCortineiroUnit && (
                        <span className="block text-[10px] text-df-silver/40">{product.priceCortineiroUnit}</span>
                      )}
                    </td>
                    <td className="text-sm tabular-nums">
                      {formatCurrency(product.priceConsumidor)}
                      {product.priceConsumidorUnit && (
                        <span className="block text-[10px] text-df-silver/40">{product.priceConsumidorUnit}</span>
                      )}
                    </td>
                    <td>
                      {product.available ? (
                        <span className="status-badge status-available text-[10px]">Disponível</span>
                      ) : (
                        <span className="status-badge status-unavailable text-[10px]">Indisponível</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(product)}
                          className="p-2 rounded-lg text-df-silver/50 hover:text-df-blue-glow hover:bg-df-navy/40 transition-colors"
                          title="Editar"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          disabled={deletingId === product.id}
                          className="p-2 rounded-lg text-df-silver/50 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40"
                          title="Excluir"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-df-navy/80 backdrop-blur-sm" onClick={closeForm} />
          <div className="relative glass-card rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <h2 className="font-display font-bold text-df-silver-light text-lg mb-6">
              {editingProduct ? "Editar produto" : "Novo produto"}
            </h2>
            <ProductForm
              form={form}
              onChange={setForm}
              onSubmit={handleSubmit}
              onCancel={closeForm}
              saving={saving}
              error={error}
              isEditing={Boolean(editingProduct)}
            />
          </div>
        </div>
      )}
    </AppLayout>
  );
}
