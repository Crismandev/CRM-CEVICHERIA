import React, { useState, useMemo } from 'react';
import type { Producto } from '../../types/database';
import { useCart } from '../../hooks/useCart';
import { Search, Sparkles, ListFilter, Soup, CupSoda, UtensilsCrossed, Candy, Beef } from 'lucide-react';

interface ProductGridProps {
  productos: Producto[];
  loading: boolean;
}

const CATEGORY_ICONS: { [key: string]: React.ComponentType<{ className?: string }> } = {
  'Todos': ListFilter,
  'Entradas': Soup,
  'Bebidas': CupSoda,
  'Platos de Fondo': UtensilsCrossed,
  'Parrillas': Beef,
  'Postres': Candy,
  'Ceviches': Soup,
  'Otros': Sparkles,
};

export const ProductGrid: React.FC<ProductGridProps> = ({ productos, loading }) => {
  const { addToCart, cart } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  const categorias = useMemo(() => {
    const cats = new Set(productos.map((p) => p.categoria).filter(Boolean));
    return ['Todos', ...Array.from(cats)];
  }, [productos]);

  const filteredProductos = useMemo(() => {
    return productos.filter((p) => {
      const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'Todos' || p.categoria === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [productos, searchTerm, selectedCategory]);

  const getVirtualStock = (producto: Producto) => {
    const cartItem = cart.find((item) => item.producto.id === producto.id);
    const cartQty = cartItem ? cartItem.cantidad : 0;
    return (producto.stock_disponible ?? 99) - cartQty;
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-700"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden gap-4">
      <div className="flex flex-col gap-3 bg-white border border-slate-200 rounded-lg p-3 sm:p-4 flex-shrink-0">
        <div className="flex overflow-x-auto gap-2 pb-1 w-full">
          {categorias.map((cat) => {
            const Icon = CATEGORY_ICONS[cat] || Sparkles;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 min-h-10 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer flex items-center gap-2 border select-none whitespace-nowrap ${
                  isSelected
                    ? 'bg-slate-700 border-slate-700 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Icon className={`h-4 w-4 ${isSelected ? 'text-white' : 'text-slate-500'}`} />
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Buscar plato o bebida..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full min-h-11 pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:bg-white focus:border-slate-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {filteredProductos.length === 0 ? (
          <div className="text-center py-16 text-slate-400 bg-white border border-slate-100 rounded-lg">
            No se encontraron platos en esta categoría.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 pb-6">
            {filteredProductos.map((p) => {
              const stockRestante = getVirtualStock(p);
              const isOutStock = stockRestante <= 0;

              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={isOutStock}
                  onClick={() => addToCart(p)}
                  className={`flex flex-col text-left bg-white border rounded-lg p-3 sm:p-4 min-h-[7.5rem] transition-all duration-150 select-none group relative ${
                    isOutStock
                      ? 'opacity-60 border-slate-200 cursor-not-allowed'
                      : 'border-slate-200 hover:border-slate-400 hover:shadow-md cursor-pointer active:scale-98'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {p.categoria}
                  </span>

                  <h3 className="font-semibold text-slate-800 text-sm sm:text-base leading-snug mb-2 group-hover:text-slate-900">
                    {p.nombre}
                  </h3>

                  <div className="mt-auto flex justify-between items-end w-full pt-2 gap-2">
                    <span className="text-sm sm:text-lg font-bold text-slate-700 whitespace-nowrap">
                      S/ {p.precio.toFixed(2)}
                    </span>

                    <span
                      className={`text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
                        isOutStock
                          ? 'bg-red-50 text-red-600'
                          : stockRestante <= 5
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-emerald-50 text-emerald-600'
                      }`}
                    >
                      {isOutStock ? 'Agotado' : `${stockRestante} unds`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
