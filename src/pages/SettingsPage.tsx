import { AppLayout } from "../components/layout/AppLayout";
import { useApp } from "../context/AppContext";

export default function SettingsPage() {
  const { user, isAdmin } = useApp();

  return (
    <AppLayout title="Configurações" subtitle="Preferências da conta">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="glass-card rounded-2xl p-6 opacity-0-start animate-fade-in-up">
          <h2 className="font-display font-semibold text-df-silver-light text-base mb-4">
            Conta
          </h2>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-df-silver/50 uppercase tracking-wider mb-1">Nome</p>
              <p className="text-sm text-df-silver-light">{user?.name}</p>
            </div>
            <div>
              <p className="text-xs text-df-silver/50 uppercase tracking-wider mb-1">E-mail</p>
              <p className="text-sm text-df-silver-light">{user?.email}</p>
            </div>
            <div>
              <p className="text-xs text-df-silver/50 uppercase tracking-wider mb-1">Perfil</p>
              <p className="text-sm text-df-silver-light capitalize">
                {isAdmin ? "Administrador" : "Usuário"}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 opacity-0-start animate-fade-in-up delay-200">
          <h2 className="font-display font-semibold text-df-silver-light text-base mb-4">
            Sobre o sistema
          </h2>
          <div className="space-y-3 text-sm text-df-silver/60">
            <p>DF METAIS v1.0.0</p>
            <p>Sistema de consulta de preços e controle de estoque de acessórios para cortinas.</p>
            {isAdmin && (
              <div className="mt-4 p-4 rounded-xl bg-df-navy/40 border border-df-silver/10">
                <p className="text-xs text-df-silver/50 uppercase tracking-wider mb-2">Credenciais de demonstração</p>
                <p className="text-xs font-mono text-df-silver/70">Admin: admin@dfmetais.com.br / admin123</p>
                <p className="text-xs font-mono text-df-silver/70 mt-1">Usuário: usuario@dfmetais.com.br / user123</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
