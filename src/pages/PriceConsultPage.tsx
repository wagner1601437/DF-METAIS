import { useMemo, useState } from "react";
import { AppLayout } from "../components/layout/AppLayout";
import ProductCard from "../components/ProductCard";
import ProductDetailScreen from "../components/ProductDetailScreen";
import { useApp, getProductById } from "../context/AppContext";

export default function PriceConsultPage() {
  const { products } = useApp();
  const [search, setSearch] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const selectedProduct = selectedProductId
    ? getProductById(products, selectedProductId)
    : undefined;

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.code.toLowerCase().includes(query)
    );
  }, [search, products]);

  if (selectedProduct) {
    return (
      <ProductDetailScreen
        product={selectedProduct}
        onBack={() => setSelectedProductId(null)}
      />
    );
  }

  return (
    <AppLayout
      title="Consulta de Preços"
      subtitle="Pesquise por nome ou código do produto"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="opacity-0-start animate-fade-in-up delay-100 mb-6 sm:mb-8">
          <div className="glass-card rounded-2xl p-4 sm:p-5">
            <label htmlFor="search" className="block text-xs font-medium text-df-silver/70 uppercase tracking-wider mb-2.5">
              Pesquisar produto
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-df-silver/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </div>
              <input
                id="search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Digite o nome ou código do produto..."
                className="input-glass w-full rounded-xl py-3.5 pl-12 pr-10 text-sm text-df-silver-light placeholder:text-df-silver/30"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-df-silver/40 hover:text-df-silver/70 transition-colors"
                  aria-label="Limpar pesquisa"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="opacity-0-start animate-fade-in-up delay-200 mb-4 sm:mb-6">
          <p className="text-df-silver/50 text-sm">
            {filteredProducts.length === products.length ? (
              <>Exibindo <span className="text-df-silver-light font-medium">{products.length}</span> produtos</>
            ) : (
              <>
                <span className="text-df-silver-light font-medium">{filteredProducts.length}</span>
                {" "}de {products.length} produtos encontrados
              </>
            )}
          </p>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onClick={(p) => setSelectedProductId(p.id)}
              />
            ))}
          </div>
        ) : (
          <div className="opacity-0-start animate-fade-in-up glass-card rounded-2xl p-10 sm:p-16 text-center">
            <h3 className="font-display font-semibold text-df-silver-light text-lg mb-2">
              Nenhum produto encontrado
            </h3>
            <p className="text-df-silver/50 text-sm max-w-sm mx-auto">
              Não encontramos produtos para &ldquo;{search}&rdquo;.
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
