import Background from "./Background";
import MeterCalculator from "./MeterCalculator";
import type { Product } from "../types/product";
import { formatCurrency } from "../utils/format";

interface ProductDetailScreenProps {
  product: Product;
  onBack: () => void;
}

function PriceBlock({
  label,
  value,
  unit,
  highlight = false,
}: {
  label: string;
  value: number;
  unit?: string;
  highlight?: boolean;
}) {
  return (
    <div className={`price-row ${highlight ? "price-row-highlight" : ""}`}>
      <div>
        <span className="price-label">{label}</span>
        {unit && (
          <span className="block text-[10px] text-df-silver/40 mt-0.5 normal-case tracking-normal">
            {unit}
          </span>
        )}
      </div>
      <span className={`price-value ${highlight ? "price-value-highlight" : ""}`}>
        {formatCurrency(value)}
      </span>
    </div>
  );
}

export default function ProductDetailScreen({ product, onBack }: ProductDetailScreenProps) {
  return (
    <div className="relative min-h-screen flex flex-col">
      <Background variant="login" />

      {/* Header */}
      <header className="relative z-20 glass-card border-b border-df-silver/10 sticky top-0">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-sm text-df-silver/60 hover:text-df-silver-light transition-colors shrink-0 px-2 py-2 -ml-2 rounded-lg hover:bg-df-navy/40"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            <span>Voltar</span>
          </button>

          <span className="text-xs text-df-silver/40 uppercase tracking-wider">
            Detalhes do produto
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        {/* Imagem e info principal */}
        <div className="opacity-0-start animate-fade-in-up glass-card rounded-2xl overflow-hidden mb-5 sm:mb-6">
          <div className="relative flex items-center justify-center h-[280px] sm:h-[320px] max-h-[350px] bg-white p-6 sm:p-8">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="max-h-full max-w-full w-auto h-auto object-contain"
            />
          </div>

          <div className="p-5 sm:p-6 border-t border-df-silver/10">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="min-w-0">
                <p className="text-xs font-mono text-df-blue-glow/90 tracking-wider uppercase mb-1.5">
                  {product.code}
                </p>
                <h1 className="font-display font-bold text-df-silver-light text-xl sm:text-2xl leading-tight">
                  {product.name}
                </h1>
              </div>
              <div className="shrink-0">
                {product.available ? (
                  <span className="status-badge status-available">
                    <span className="status-dot" />
                    Disponível
                  </span>
                ) : (
                  <span className="status-badge status-unavailable">
                    <span className="status-dot" />
                    Indisponível no momento
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
            <PriceBlock
              label="Cortineiro"
              value={product.priceCortineiro}
              unit={product.priceCortineiroUnit}
            />
            <PriceBlock
              label="Consumidor final"
              value={product.priceConsumidor}
              unit={product.priceConsumidorUnit}
              highlight
            />
            </div>
          </div>
        </div>

        {/* Calculadora de metragem */}
        {product.meterCalculator && (
          <div className="opacity-0-start animate-fade-in-up delay-200">
            <MeterCalculator product={product} />
          </div>
        )}
      </main>

      <footer className="relative z-10 py-4 text-center text-df-silver/30 text-xs tracking-wider">
        © 2026 DF METAIS — Todos os direitos reservados
      </footer>
    </div>
  );
}
