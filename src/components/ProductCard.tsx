import type { Product } from "../types/product";
import { formatCurrency } from "../utils/format";

interface ProductCardProps {
  product: Product;
  index?: number;
  onClick?: (product: Product) => void;
}

export default function ProductCard({ product, index = 0, onClick }: ProductCardProps) {
  return (
    <article
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={() => onClick?.(product)}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick(product);
        }
      }}
      className={`product-card glass-card rounded-2xl overflow-hidden opacity-0-start animate-fade-in-up group ${
        onClick ? "cursor-pointer" : ""
      }`}
      style={{ animationDelay: `${Math.min(index * 0.06, 0.5)}s` }}
    >
      {/* Imagem */}
      <div className="relative aspect-[4/3] bg-df-navy/60 overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-df-navy/80 via-transparent to-transparent" />

        {/* Status */}
        <div className="absolute top-3 right-3">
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

      {/* Conteúdo */}
      <div className="p-4 sm:p-5">
        <p className="text-[11px] font-mono text-df-blue-glow/80 tracking-wider uppercase mb-1">
          {product.code}
        </p>
        <h3 className="font-display font-semibold text-df-silver-light text-sm sm:text-base leading-snug mb-4 line-clamp-2">
          {product.name}
        </h3>

        {/* Preços */}
        <div className="space-y-2.5">
          <div className="price-row">
            <div>
              <span className="price-label">Cortineiro</span>
              {product.priceCortineiroUnit && (
                <span className="block text-[10px] text-df-silver/40 mt-0.5 normal-case tracking-normal">
                  {product.priceCortineiroUnit}
                </span>
              )}
            </div>
            <span className="price-value">{formatCurrency(product.priceCortineiro)}</span>
          </div>
          <div className="price-row price-row-highlight">
            <div>
              <span className="price-label">Consumidor final</span>
              {product.priceConsumidorUnit && (
                <span className="block text-[10px] text-df-silver/40 mt-0.5 normal-case tracking-normal">
                  {product.priceConsumidorUnit}
                </span>
              )}
            </div>
            <span className="price-value price-value-highlight">
              {formatCurrency(product.priceConsumidor)}
            </span>
          </div>
        </div>

        {product.meterCalculator && (
          <p className="mt-3 text-[11px] text-df-blue-glow/70 flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008zm0 2.25h.008v.008H8.25V12zm0 2.25h.008v.008H8.25v-.008zm0 2.25h.008v.008H8.25V18zm2.498-6.75h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V12zm0 2.25h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V18zm2.504-6.75h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V12zm0 2.25h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V18zm2.496-6.75h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V12zm0 2.25h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V18z" />
            </svg>
            Calculadora de metragem
          </p>
        )}
      </div>
    </article>
  );
}
