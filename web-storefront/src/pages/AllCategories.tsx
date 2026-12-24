import { Link } from 'react-router-dom';
import { useState, useEffect, Fragment } from 'react';
import {
  Cpu,
  Fan,
  CircuitBoard,
  MemoryStick,
  HardDrive,
  MonitorSmartphone,
  Power,
  Box,
  Monitor,
  Keyboard,
  Headphones,
  Laptop,
  ChevronDown,
  ChevronRight,
  CheckSquare,
  Square,
  X,
  Filter,
  Package,
  Star,
  ArrowUpRight,
} from 'lucide-react';
import api from '@/lib/api';
import { useCart, formatINR } from '@/lib/cart';
import { getImageUrl } from '@/lib/utils';
import type { Product } from '@/types';

const catIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Processor: Cpu,
  'CPU Cooler': Fan,
  Motherboard: CircuitBoard,
  RAM: MemoryStick,
  GPU: MonitorSmartphone,
  Storage: HardDrive,
  PSU: Power,
  Case: Box,
  Monitor: Monitor,
  Peripherals: Keyboard,
  Accessories: Headphones,
  Laptop: Laptop,
};

type CatNode = { _id: string; name: string; description?: string; image?: string; parent?: { _id: string; name: string } | null };

export default function AllCategories() {
  const [categories, setCategories] = useState<CatNode[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [condition, setCondition] = useState(() => localStorage.getItem('primex_condition') || 'refurbished');
  const { add, open: openCart } = useCart();
  const [visibleCount, setVisibleCount] = useState(16);

  useEffect(() => {
    Promise.all([
      api.get('/categories', { params: { condition } }).then(({ data }) => setCategories(Array.isArray(data) ? data : [])).catch(() => {}),
      api.get('/products').then(({ data }) => setProducts(Array.isArray(data) ? data : [])).catch(() => {}),
    ]);
  }, [condition]);

  const mainCats = categories.filter((c) => !c.parent);
  const getSubs = (pid: string) => categories.filter((c) => c.parent?._id === pid);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const toggleSelectAll = () => {
    const allIds = new Set(categories.map((c) => c._id));
    setSelectedIds(selectedIds.size === allIds.size ? new Set() : allIds);
  };

  const clearSelection = () => setSelectedIds(new Set());
  const selectedCats = categories.filter((c) => selectedIds.has(c._id));
  const selectedNames = new Set(selectedCats.map((c) => c.name));

  const filteredProducts = products.filter((p) => {
    if (selectedIds.size === 0) return false;
    return selectedNames.has(p.category) || selectedNames.has(p.subCategory || '');
  });

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  const handleAdd = (p: Product) => {
    add(p);
    openCart();
    setAddedIds((prev) => new Set(prev).add(p._id));
    setTimeout(() => setAddedIds((prev) => { const n = new Set(prev); n.delete(p._id); return n; }), 1500);
  };

  return (
    <div className="mx-auto max-w-[1380px] px-3 sm:px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2a2b2f] pb-6 mb-8">
        <div>
          <div className="font-mono-hud text-xs text-[#ff4f1f] mb-2">( DIRECTORY )</div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">
            ALL CATEGORIES
          </h1>
          <p className="font-mono-hud text-[11px] text-[#9b978e] mt-1">
            {mainCats.length} MAIN · {categories.length - mainCats.length} SUB · {products.length} PRODUCTS
          </p>
        </div>

        <div className="flex items-center rounded-full border border-[#2a2b2f] bg-[#131315] p-1">
          {(['new', 'refurbished'] as const).map((c) => (
            <button
              key={c}
              onClick={() => {
                setCondition(c);
                localStorage.setItem('primex_condition', c);
              }}
              className={`rounded-full px-5 py-2 font-mono-hud text-[11px] font-bold transition ${
                condition === c ? 'bg-[#ff4f1f] text-[#0a0a0b]' : 'text-[#9b978e] hover:text-[#ece8df]'
              }`}
            >
              {c.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {selectedIds.size > 0 && (
        <div className="mb-6 rounded-2xl border border-[#ff4f1f]/40 bg-[#ff4f1f]/5 p-4 flex items-center gap-3 flex-wrap">
          <Filter className="h-4 w-4 text-[#ff4f1f] shrink-0" />
          <span className="font-mono-hud text-[11px] text-[#ff4f1f]">
            {selectedIds.size} SELECTED · {filteredProducts.length} PRODUCTS
          </span>
          <div className="flex-1 flex gap-1.5 flex-wrap">
            {selectedCats.map((c) => (
              <span
                key={c._id}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2a2b2f] bg-[#131315] px-3 py-1 font-mono-hud text-[10px] text-[#ece8df]"
              >
                {c.parent ? `${c.parent.name} > ` : ''}
                {c.name}
                <button onClick={() => toggleSelect(c._id)} className="hover:text-[#ff4f1f]">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <button onClick={clearSelection} className="font-mono-hud text-[10px] text-[#9b978e] hover:text-[#ff4f1f]">
            CLEAR ALL
          </button>
        </div>
      )}

      <div className="mb-6 overflow-x-auto rounded-2xl border border-[#2a2b2f] bg-[#131315]">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#2a2b2f] bg-[#0a0a0b]/60">
              <th className="w-12 px-4 py-3.5" />
              <th className="px-0 py-3.5 text-left font-mono-hud text-[10px] text-[#9b978e]">CATEGORY</th>
              <th className="px-4 py-3.5 text-center font-mono-hud text-[10px] text-[#9b978e] w-20">SUBS</th>
              <th className="px-4 py-3.5 text-center font-mono-hud text-[10px] text-[#9b978e] w-28">BROWSE</th>
            </tr>
          </thead>
          <tbody>
            {mainCats.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center font-mono-hud text-xs text-[#9b978e]">
                  NO CATEGORIES FOUND
                </td>
              </tr>
            ) : (
              mainCats.map((cat) => {
                const subs = getSubs(cat._id);
                const isExpanded = expanded[cat._id];
                const isSelected = selectedIds.has(cat._id);
                const Icon = catIcons[cat.name] || Box;

                return (
                  <Fragment key={cat._id}>
                    <tr className={`border-b border-[#2a2b2f]/60 transition ${isSelected ? 'bg-[#ff4f1f]/5' : 'hover:bg-[#1b1c1f]/60'}`}>
                      <td className="px-4 py-3.5">
                        <button onClick={() => toggleSelect(cat._id)} className="rounded p-0.5">
                          {isSelected ? <CheckSquare className="h-4 w-4 text-[#ff4f1f]" /> : <Square className="h-4 w-4 text-[#5c5a55]" />}
                        </button>
                      </td>
                      <td className="px-0 py-3.5">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => setExpanded({ ...expanded, [cat._id]: !isExpanded })}
                            className="rounded p-0.5 text-[#9b978e] hover:text-[#ece8df]"
                          >
                            {subs.length > 0 ? (
                              isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
                            ) : (
                              <span className="w-4 inline-block" />
                            )}
                          </button>
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2a2b2f] bg-dot-matrix text-[#ff4f1f]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-display text-sm font-bold uppercase text-[#ece8df]">{cat.name}</span>
                            {cat.description && <p className="text-xs text-[#9b978e] truncate max-w-64">{cat.description}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono text-xs text-[#9b978e]">{subs.length}</td>
                      <td className="px-4 py-3.5 text-center">
                        <Link
                          to={`/category/${encodeURIComponent(cat.name)}?condition=${condition}`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#3d3e43] px-3.5 py-1 font-mono-hud text-[10px] text-[#ece8df] hover:border-[#ff4f1f] hover:bg-[#ff4f1f] hover:text-[#0a0a0b] transition"
                        >
                          OPEN <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>

                    {isExpanded &&
                      subs.map((sub) => {
                        const subSelected = selectedIds.has(sub._id);
                        return (
                          <tr key={sub._id} className={`border-b border-[#2a2b2f]/40 ${subSelected ? 'bg-[#ff4f1f]/5' : 'hover:bg-[#1b1c1f]/40'}`}>
                            <td className="px-4 py-2.5">
                              <button onClick={() => toggleSelect(sub._id)} className="rounded p-0.5 ml-6">
                                {subSelected ? <CheckSquare className="h-4 w-4 text-[#ff4f1f]" /> : <Square className="h-4 w-4 text-[#5c5a55]" />}
                              </button>
                            </td>
                            <td className="px-0 py-2.5">
                              <div className="flex items-center gap-3 ml-4">
                                <span className="border-l border-[#ff4f1f]/40 pl-3 inline-block w-4" />
                                <span className="text-sm text-[#ece8df]/90">{sub.name}</span>
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-center text-xs text-[#5c5a55]">—</td>
                            <td className="px-4 py-2.5 text-center">
                              <Link
                                to={`/category/${encodeURIComponent(cat.name)}?sub=${encodeURIComponent(sub.name)}`}
                                className="rounded-full border border-[#2a2b2f] px-3 py-1 font-mono-hud text-[10px] text-[#9b978e] hover:border-[#ff4f1f] hover:text-[#ff4f1f] transition"
                              >
                                VIEW
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3 mb-8">
        <button
          onClick={toggleSelectAll}
          className="inline-flex items-center gap-2 font-mono-hud text-[11px] text-[#9b978e] hover:text-[#ff4f1f]"
        >
          {selectedIds.size === categories.length ? <CheckSquare className="h-4 w-4 text-[#ff4f1f]" /> : <Square className="h-4 w-4" />}
          {selectedIds.size === categories.length ? 'DESELECT ALL' : 'SELECT ALL'}
        </button>
        <span className="font-mono text-xs text-[#5c5a55]">
          {selectedIds.size}/{categories.length}
        </span>
      </div>

      {selectedIds.size > 0 && (
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase text-[#ece8df] mb-4">
            MATCHING HARDWARE ({filteredProducts.length})
          </h2>
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#2a2b2f] py-16 text-center">
              <Package className="h-12 w-12 text-[#3d3e43]" />
              <p className="mt-3 text-sm text-[#9b978e]">No products found in selected categories.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleProducts.map((p) => {
                const Icon2 = catIcons[p.category] || Package;
                const added = addedIds.has(p._id);
                const eff = p.salePrice && p.salePrice > 0 ? p.salePrice : p.price;
                return (
                  <Link
                    key={p._id}
                    to={`/product/${p._id}`}
                    className="group flex flex-col rounded-2xl border border-[#2a2b2f] bg-[#131315] p-4 transition hover:border-[#ff4f1f]"
                  >
                    <div className="aspect-square flex items-center justify-center rounded-xl border border-[#2a2b2f] bg-dot-matrix mb-3 overflow-hidden">
                      {p.images?.[0] ? (
                        <img src={getImageUrl(p.images[0])} alt={p.name} className="h-full w-full object-cover" />
                      ) : (
                        <Icon2 className="h-12 w-12 text-[#3d3e43]" />
                      )}
                    </div>
                    <div className="font-mono-hud text-[10px] text-[#9b978e]">{p.category}</div>
                    <h3 className="mt-1 line-clamp-2 font-display text-sm font-bold uppercase text-[#ece8df] group-hover:text-[#ff4f1f] transition">
                      {p.name}
                    </h3>
                    {p.averageRating > 0 && (
                      <div className="mt-1 flex items-center gap-1 font-mono text-[10px] text-[#9b978e]">
                        <Star className="h-3 w-3 fill-[#ff4f1f] text-[#ff4f1f]" /> {p.averageRating.toFixed(1)}
                      </div>
                    )}
                    <div className="mt-auto flex items-center justify-between pt-3 border-t border-[#2a2b2f]/60">
                      <div>
                        <div className="font-mono text-sm font-bold text-[#ece8df]">{formatINR(eff)}</div>
                        {p.salePrice && p.salePrice > 0 && (
                          <div className="font-mono text-[10px] text-[#5c5a55] line-through">{formatINR(p.price)}</div>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleAdd(p);
                        }}
                        className={`rounded-full border px-3 py-1 font-mono-hud text-[10px] transition ${
                          added
                            ? 'border-[#ff4f1f] bg-[#ff4f1f] text-[#0a0a0b] font-bold'
                            : 'border-[#3d3e43] text-[#ece8df] hover:border-[#ff4f1f] hover:bg-[#ff4f1f] hover:text-[#0a0a0b]'
                        }`}
                      >
                        {added ? 'ADDED ✓' : 'BUY ↗'}
                      </button>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
          {visibleCount < filteredProducts.length && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => setVisibleCount((c) => c + 16)}
                className="rounded-full border border-[#3d3e43] bg-[#131315] px-8 py-3 font-mono-hud text-xs text-[#ece8df] hover:border-[#ff4f1f] transition"
              >
                LOAD MORE [{filteredProducts.length - visibleCount} LEFT]
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
