import { useMemo, useState } from "react";
import type { Product } from "../types/product";
import { formatCurrency } from "../utils/format";

interface MeterCalculatorProps {
  product: Product;
}

function formatMeters(value: number): string {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function buildWhatsAppMessage(product: Product, meters: number, total: number): string {
  return [
    `*${product.name}*`,
    `Código: ${product.code}`,
    `Metragem: ${formatMeters(meters)} m`,
    `Valor total: ${formatCurrency(total)}`,
    "",
    "_DF METAIS — Acessórios para Cortinas_",
  ].join("\n");
}

export default function MeterCalculator({ product }: MeterCalculatorProps) {
  const [metersInput, setMetersInput] = useState("");
  const [copied, setCopied] = useState(false);

  const pricePerMeter = product.meterCalculator!.pricePerMeter;

  const meters = useMemo(() => {
    const parsed = parseFloat(metersInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [metersInput]);

  const total = useMemo(() => meters * pricePerMeter, [meters, pricePerMeter]);

  const handleCopyWhatsApp = async () => {
    if (meters <= 0) return;

    const message = buildWhatsAppMessage(product, meters, total);

    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = message;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-df-blue-bright/15 flex items-center justify-center">
          <svg className="w-4 h-4 text-df-blue-glow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008zm0 2.25h.008v.008H8.25V12zm0 2.25h.008v.008H8.25v-.008zm0 2.25h.008v.008H8.25V18zm2.498-6.75h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V12zm0 2.25h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V18zm2.504-6.75h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V12zm0 2.25h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V18zm2.496-6.75h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V12zm0 2.25h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V18z" />
          </svg>
        </div>
        <div>
          <h3 className="font-display font-semibold text-df-silver-light text-sm sm:text-base">
            Calculadora de Metragem
          </h3>
          <p className="text-df-silver/50 text-xs mt-0.5">
            {formatCurrency(pricePerMeter)} por metro
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="meters" className="block text-xs font-medium text-df-silver/70 uppercase tracking-wider mb-2">
            Quantidade de metros
          </label>
          <div className="relative">
            <input
              id="meters"
              type="text"
              inputMode="decimal"
              value={metersInput}
              onChange={(e) => setMetersInput(e.target.value)}
              placeholder="Ex: 3,5"
              className="input-glass w-full rounded-xl py-3.5 pl-4 pr-12 text-sm text-df-silver-light placeholder:text-df-silver/30"
            />
            <span className="absolute inset-y-0 right-0 pr-4 flex items-center text-df-silver/40 text-sm font-medium">
              m
            </span>
          </div>
        </div>

        {meters > 0 && (
          <div className="calc-total opacity-0-start animate-fade-in-up">
            <p className="text-xs uppercase tracking-wider text-df-silver/50 mb-1">
              Cálculo
            </p>
            <p className="text-sm text-df-silver/60 mb-3">
              {formatMeters(meters)} m × {formatCurrency(pricePerMeter)}
            </p>
            <div className="flex items-end justify-between gap-4">
              <span className="text-xs uppercase tracking-wider text-df-silver/50 pb-1">
                Valor total
              </span>
              <span className="calc-total-value">{formatCurrency(total)}</span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleCopyWhatsApp}
          disabled={meters <= 0}
          className="btn-whatsapp w-full rounded-xl py-3.5 text-sm font-semibold tracking-wide disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5"
        >
          {copied ? (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              Copiado!
            </>
          ) : (
            <>
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Copiar para WhatsApp
            </>
          )}
        </button>
      </div>
    </div>
  );
}
