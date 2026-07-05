import { AppLayout } from "../components/layout/AppLayout";
import { useApp } from "../context/AppContext";
import { formatCurrency } from "../utils/format";

export default function AdminDashboardPage() {
  const { products, isAdmin } = useApp();

  if (!isAdmin) {
    return (
      <AppLayout title="Acesso negado" subtitle="Área restrita">
        <div className="max-w-lg mx-auto px-4 py-16 text-center glass-card rounded-2xl mt-8">
          <p className="text-df-silver/60">O painel administrativo é exclusivo para administradores.</p>
        </div>
      </AppLayout>
    );
  }

  const total = products.length;
  const available = products.filter((p) => p.available).length;
  const unavailable = total - available;
  const withCalculator = products.filter((p) => p.meterCalculator).length;

  const stats = [
    { label: "Total de produtos", value: total, color: "text-df-blue-glow" },
    { label: "Disponíveis", value: available, color: "text-emerald-400" },
    { label: "Indisponíveis", value: unavailable, color: "text-red-400" },
    { label: "Com calculadora", value: withCalculator, color: "text-df-silver-light" },
  ];

  return (
    <AppLayout title="Painel Administrativo" subtitle="Visão geral do sistema">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className="glass-card rounded-2xl p-5 opacity-0-start animate-fade-in-up">
              <p className="text-xs text-df-silver/50 uppercase tracking-wider mb-2">{stat.label}</p>
              <p className={`font-display text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-2xl p-6 sm:p-8 opacity-0-start animate-fade-in-up delay-200">
          <h2 className="font-display font-semibold text-df-silver-light text-lg mb-4">
            Ações rápidas
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <QuickAction
              title="Gerenciar produtos"
              description="Adicionar, editar ou excluir produtos do catálogo"
              page="products"
            />
            <QuickAction
              title="Consulta de preços"
              description="Visualizar catálogo como os usuários veem"
              page="consult"
            />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 sm:p-8 mt-6 opacity-0-start animate-fade-in-up delay-300">
          <h2 className="font-display font-semibold text-df-silver-light text-lg mb-4">
            Produtos recentes
          </h2>
          <div className="space-y-3">
            {products.slice(0, 5).map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-4 py-2 border-b border-df-silver/5 last:border-0">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={p.imageUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />
                  <div className="min-w-0">
                    <p className="text-sm text-df-silver-light truncate">{p.name}</p>
                    <p className="text-xs text-df-silver/40 font-mono">{p.code}</p>
                  </div>
                </div>
                <span className="text-sm text-df-blue-glow/80 tabular-nums shrink-0">
                  {formatCurrency(p.priceConsumidor)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function QuickAction({
  title,
  description,
  page,
}: {
  title: string;
  description: string;
  page: "products" | "consult";
}) {
  const { setCurrentPage } = useApp();

  return (
    <button
      onClick={() => setCurrentPage(page)}
      className="text-left p-4 rounded-xl border border-df-silver/10 hover:border-df-blue-glow/30 hover:bg-df-navy/30 transition-all group"
    >
      <p className="font-medium text-df-silver-light group-hover:text-df-blue-glow transition-colors">{title}</p>
      <p className="text-xs text-df-silver/50 mt-1">{description}</p>
    </button>
  );
}
