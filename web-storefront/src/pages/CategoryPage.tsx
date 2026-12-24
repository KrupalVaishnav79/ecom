import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useState, useEffect, useMemo, Fragment } from 'react';
import {
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronRight,
  Package,
  Star,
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
  CheckSquare,
  Square,
  ArrowUpRight,
} from 'lucide-react';
import { fetchProducts } from '@/data/products';
import { useCart, formatINR } from '@/lib/cart';
import { getImageUrl } from '@/lib/utils';
import api from '@/lib/api';
import type { Product } from '@/types';
import { ProductCardSkeleton } from '@/components/Skeleton';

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

type CatNode = { _id: string; name: string; parent?: { _id: string; name: string } | null };

export default function CategoryPage() {
  const { categoryName } = useParams<{ categoryName: string }>();
  const [searchParams] = useSearchParams();
  const { add, open: openCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [allCats, setAllCats] = useState<CatNode[]>([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState('default');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);
  const [showFilters, setShowFilters] = useState(false);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [selectedCatIds, setSelectedCatIds] = useState<Set<string>>(new Set());
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
  const [visibleCount, setVisibleCount] = useState(16);
  const [loading, setLoading] = useState(true);
  const urlCond = searchParams.get('condition');
  const condition = urlCond || localStorage.getItem('primex_condition') || 'refurbished';

  useEffect(() => {
    if (urlCond) localStorage.setItem('primex_condition', urlCond);
    setSearch(searchParams.get('search') || '');
    setSort('default');
    setPriceRange([0, 500000]);
    setSelectedCatIds(new Set());
  }, [urlCond, searchParams]);

  useEffect(() => {
    Promise.all([
      fetchProducts().then(setProducts),
      api.get('/categories', { params: { condition } }).then(({ data }) => setAllCats(Array.isArray(data) ? data : [])).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [condition]);

  useEffect(() => {
    setVisibleCount(16);
  }, [search, condition, selectedCatIds, sort, priceRange, categoryName]);

  const mainCats = allCats.filter((c) => !c.parent);
  const currentMain = categoryName && categoryName !== 'all' ? categoryName : null;
  const getSubs = (pid: string) => allCats.filter((c) => c.parent?._id === pid);

  const toggleCat = (id: string) => {
    setSelectedCatIds((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const selectedCats = allCats.filter((c) => selectedCatIds.has(c._id));
  const selectedCatNames = new Set(selectedCats.map((c) => c.name));

  const filtered = useMemo(() => {
    let result = [...products];
    if (categoryName && categoryName !== 'all') result = result.filter((p) => p.category === categoryName);
    if (selectedCatIds.size > 0) {
      result = result.filter((p) => selectedCatNames.has(p.category) || selectedCatNames.has(p.subCategory || ''));
    }
    if (condition) result = result.filter((p) => p.condition === condition);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((p) => p.name.toLowerCase().includes(q));
    }
    const eff = (p: Product) => p.salePrice || p.price;
    result = result.filter((p) => eff(p) >= priceRange[0] && eff(p) <= priceRange[1]);
    if (sort === 'price-asc') result.sort((a, b) => eff(a) - eff(b));
    else if (sort === 'price-desc') result.sort((a, b) => eff(b) - eff(a));
    else if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'rating') result.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
    return result;
  }, [products, categoryName, search, sort, priceRange, selectedCatIds, condition]);

  const paginated = filtered.slice(0, visibleCount);

  const handleAdd = (p: Product) => {
    add(p);
    openCart();
    setAddedIds((prev) => new Set(prev).add(p._id));
    setTimeout(() => setAddedIds((prev) => { const n = new Set(prev); n.delete(p._id); return n; }), 1500);
  };

  const prices = products.map((p) => p.salePrice || p.price);
  const minPrice = Math.min(...prices, 0);
  const maxPrice = Math.max(...prices, 500000);

  const categoryTitle = categoryName === 'all' ? 'ALL HARDWARE' : currentMain || 'CATALOG';
  const Icon = currentMain ? catIcons[currentMain] || Box : Package;

  return (
    <div className="mx-auto max-w-[1380px] px-3 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2a2b2f] pb-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2a2b2f] bg-dot-matrix text-[#ff4f1f]">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <div className="font-mono-hud text-[11px] text-[#ff4f1f]">
              ( CATALOG · {condition.toUpperCase()} )
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#ece8df]">
              {categoryTitle}
            </h1>
            <p className="font-mono-hud text-[11px] text-[#9b978e] mt-1">
              {filtered.length} UNIT{filtered.length !== 1 ? 'S' : ''} FOUND
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center gap-2 rounded-full border border-[#2a2b2f] bg-[#131315] px-4 py-2.5 font-mono-hud text-[11px] text-[#ece8df] hover:border-[#ff4f1f] transition lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> FILTERS
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 rounded-full border border-[#2a2b2f] bg-[#131315] px-4 font-mono-hud text-[11px] text-[#ece8df] outline-none focus:border-[#ff4f1f] cursor-pointer"
          >
            <option value="default">SORT: DEFAULT</option>
            <option value="price-asc">PRICE: LOW → HIGH</option>
            <option value="price-desc">PRICE: HIGH → LOW</option>
            <option value="name">NAME: A → Z</option>
            <option value="rating">TOP RATED</option>
          </select>
        </div>
      </div>

      {/* Selected Categories Bar */}
      {selectedCatIds.size > 0 && (
        <div className="mb-6 rounded-2xl border border-[#ff4f1f]/40 bg-[#ff4f1f]/5 p-3.5 flex items-center gap-3 flex-wrap">
          <span className="font-mono-hud text-[11px] text-[#ff4f1f] shrink-0">
            {selectedCatIds.size} SELECTED · {filtered.length} RESULTS
          </span>
          <div className="flex-1 flex gap-1.5 flex-wrap">
            {selectedCats.map((c) => (
              <span
                key={c._id}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2a2b2f] bg-[#131315] px-3 py-1 font-mono-hud text-[10px] text-[#ece8df]"
              >
                {c.parent ? `${c.parent.name} > ` : ''}
                {c.name}
                <button onClick={() => toggleCat(c._id)} className="hover:text-[#ff4f1f]">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <button
            onClick={() => setSelectedCatIds(new Set())}
            className="font-mono-hud text-[10px] text-[#9b978e] hover:text-[#ff4f1f] shrink-0"
          >
            CLEAR ALL
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Mobile filter overlay */}
        {showFilters && (
          <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setShowFilters(false)}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <div
              className="absolute inset-y-0 left-0 w-72 bg-[#0a0a0b] border-r border-[#2a2b2f] overflow-y-auto p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-mono-hud text-xs text-[#ece8df]">FILTERS</h3>
                <button onClick={() => setShowFilters(false)} className="rounded-full p-1.5 text-[#9b978e] hover:text-[#ece8df]">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <FilterContent
                mainCats={mainCats}
                catIcons={catIcons}
                currentMain={currentMain}
                expandedCats={expandedCats}
                setExpandedCats={setExpandedCats}
                selectedCatIds={selectedCatIds}
                toggleCat={toggleCat}
                getSubs={getSubs}
                minPrice={minPrice}
                maxPrice={maxPrice}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                condition={condition}
              />
            </div>
          </div>
        )}

        {/* Desktop sidebar */}
        <aside className="hidden lg:block lg:w-64 lg:shrink-0 space-y-6">
          <FilterContent
            mainCats={mainCats}
            catIcons={catIcons}
            currentMain={currentMain}
            expandedCats={expandedCats}
            setExpandedCats={setExpandedCats}
            selectedCatIds={selectedCatIds}
            toggleCat={toggleCat}
            getSubs={getSubs}
            minPrice={minPrice}
            maxPrice={maxPrice}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            condition={condition}
          />
        </aside>

        {/* Product Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#2a2b2f] bg-[#131315] py-20 text-center px-4">
              <Package className="h-14 w-14 text-[#3d3e43]" />
              <h3 className="mt-4 font-display text-2xl font-extrabold uppercase text-[#ece8df]">NO HARDWARE FOUND</h3>
              <p className="mt-1 text-sm text-[#9b978e]">Try adjusting your search query, condition, or price filters.</p>
              <button
                onClick={() => {
                  setSearch('');
                  setPriceRange([minPrice, maxPrice]);
                  setSort('default');
                  setSelectedCatIds(new Set());
                }}
                className="mt-5 rounded-full bg-[#ff4f1f] px-6 py-2.5 font-mono-hud text-xs font-bold text-[#0a0a0b] hover:brightness-110 transition"
              >
                RESET FILTERS
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {paginated.map((p) => {
                  const Icon2 = catIcons[p.category] || Package;
                  const added = addedIds.has(p._id);
                  const eff = p.salePrice && p.salePrice > 0 ? p.salePrice : p.price;
                  return (
                    <Link
                      key={p._id}
                      to={`/product/${p._id}`}
                      className="group flex flex-col rounded-2xl border border-[#2a2b2f] bg-[#131315] p-4 transition hover:border-[#ff4f1f]"
                    >
                      <div className="relative aspect-square overflow-hidden rounded-xl border border-[#2a2b2f]/80 bg-dot-matrix mb-4 flex items-center justify-center">
                        <span className="absolute left-3 top-3 rounded-full border border-[#3d3e43] bg-[#0a0a0b]/85 px-2.5 py-0.5 font-mono-hud text-[9px] text-[#ece8df]">
                          {(p.condition || 'refurb').toUpperCase()}
                        </span>
                        {p.images?.[0] ? (
                          <img
                            src={getImageUrl(p.images[0])}
                            alt={p.name}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <Icon2 className="h-14 w-14 text-[#3d3e43]" />
                        )}
                      </div>

                      <div className="font-mono-hud text-[10px] text-[#9b978e]">
                        {p.category}
                        {p.subCategory ? ` · ${p.subCategory}` : ''}
                      </div>
                      <h3 className="mt-1 line-clamp-2 font-display text-base font-bold uppercase leading-snug text-[#ece8df] group-hover:text-[#ff4f1f] transition">
                        {p.name}
                      </h3>

                      {p.averageRating > 0 && (
                        <div className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-[#9b978e]">
                          <Star className="h-3 w-3 fill-[#ff4f1f] text-[#ff4f1f]" />
                          {p.averageRating.toFixed(1)} ({p.totalReviews})
                        </div>
                      )}

                      <div className="mt-auto flex items-center justify-between pt-4 border-t border-[#2a2b2f]/60">
                        <div>
                          <div className="font-mono text-base font-bold text-[#ece8df]">{formatINR(eff)}</div>
                          {p.salePrice && p.salePrice > 0 && (
                            <div className="font-mono text-xs text-[#5c5a55] line-through">{formatINR(p.price)}</div>
                          )}
                        </div>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAdd(p);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono-hud text-[10px] transition ${
                            added
                              ? 'border-[#ff4f1f] bg-[#ff4f1f] text-[#0a0a0b] font-bold'
                              : 'border-[#3d3e43] bg-[#0a0a0b] text-[#ece8df] hover:border-[#ff4f1f] hover:bg-[#ff4f1f] hover:text-[#0a0a0b]'
                          }`}
                        >
                          {added ? 'ADDED ✓' : (
                            <>
                              BUY <ArrowUpRight className="h-3 w-3" />
                            </>
                          )}
                        </button>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {visibleCount < filtered.length && (
                <div className="mt-8 flex justify-center">
                  <button
                    onClick={() => setVisibleCount((c) => c + 16)}
                    className="rounded-full border border-[#3d3e43] bg-[#131315] px-8 py-3 font-mono-hud text-xs text-[#ece8df] hover:border-[#ff4f1f] hover:text-[#ff4f1f] transition"
                  >
                    LOAD MORE [{filtered.length - visibleCount} LEFT]
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterContent({
  mainCats,
  catIcons,
  currentMain,
  expandedCats,
  setExpandedCats,
  selectedCatIds,
  toggleCat,
  getSubs,
  minPrice,
  maxPrice,
  priceRange,
  setPriceRange,
  condition,
}: any) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#2a2b2f] bg-[#131315] p-5">
        <h3 className="font-mono-hud text-[11px] text-[#9b978e] mb-3">CATEGORIES</h3>

        <Link
          to={`/category/all?condition=${condition}`}
          className={`block rounded-xl px-3 py-2 font-mono-hud text-[11px] mb-2 transition ${
            !currentMain ? 'bg-[#ff4f1f] text-[#0a0a0b] font-bold' : 'text-[#9b978e] hover:text-[#ece8df]'
          }`}
        >
          ALL PRODUCTS
        </Link>

        <div className="space-y-0.5">
          {mainCats.map((cat: any) => {
            const subs = getSubs(cat._id);
            const isExpanded = expandedCats[cat._id];
            const isSelected = selectedCatIds.has(cat._id);
            const isActive = currentMain === cat.name;

            return (
              <Fragment key={cat._id}>
                <div className={`flex items-center gap-2 rounded-xl px-2 py-1.5 transition ${isActive ? 'bg-[#ff4f1f]/10' : ''}`}>
                  <button onClick={() => toggleCat(cat._id)} className="rounded p-0.5 shrink-0">
                    {isSelected ? (
                      <CheckSquare className="h-4 w-4 text-[#ff4f1f]" />
                    ) : (
                      <Square className="h-4 w-4 text-[#5c5a55]" />
                    )}
                  </button>

                  <Link
                    to={`/category/${encodeURIComponent(cat.name)}?condition=${condition}`}
                    className="flex items-center gap-2 flex-1 min-w-0 text-sm text-[#9b978e] hover:text-[#ece8df] transition"
                  >
                    {catIcons[cat.name] ? <IconComp icon={catIcons[cat.name]} /> : <Box className="h-4 w-4 shrink-0" />}
                    <span className={`truncate ${isActive ? 'text-[#ff4f1f] font-semibold' : ''}`}>{cat.name}</span>
                  </Link>

                  {subs.length > 0 && (
                    <button
                      onClick={() => setExpandedCats({ ...expandedCats, [cat._id]: !isExpanded })}
                      className="rounded p-0.5 text-[#9b978e] hover:text-[#ece8df] shrink-0"
                    >
                      {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>

                {isExpanded && subs.length > 0 && (
                  <div className="ml-7 space-y-0.5 border-l border-[#2a2b2f] pl-3">
                    {subs.map((sub: any) => {
                      const subSelected = selectedCatIds.has(sub._id);
                      return (
                        <label
                          key={sub._id}
                          className="flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-[#1b1c1f] text-sm transition"
                        >
                          <button onClick={() => toggleCat(sub._id)} className="rounded p-0.5">
                            {subSelected ? (
                              <CheckSquare className="h-3.5 w-3.5 text-[#ff4f1f]" />
                            ) : (
                              <Square className="h-3.5 w-3.5 text-[#5c5a55]" />
                            )}
                          </button>
                          <span className={`flex-1 ${subSelected ? 'text-[#ff4f1f] font-semibold' : 'text-[#9b978e]'}`}>
                            {sub.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-[#2a2b2f] bg-[#131315] p-5">
        <h3 className="font-mono-hud text-[11px] text-[#9b978e]">PRICE CEILING</h3>
        <div className="mt-4 space-y-3">
          <input
            type="range"
            min={minPrice}
            max={maxPrice}
            step={1000}
            value={priceRange[1]}
            onChange={(e: any) => setPriceRange([priceRange[0], Number(e.target.value)])}
            className="w-full accent-[#ff4f1f]"
          />
          <div className="flex items-center justify-between font-mono text-xs text-[#ece8df]">
            <span>{formatINR(priceRange[0])}</span>
            <span>{formatINR(priceRange[1])}</span>
          </div>
          <button
            onClick={() => setPriceRange([minPrice, maxPrice])}
            className="font-mono-hud text-[10px] text-[#ff4f1f] hover:underline"
          >
            RESET RANGE
          </button>
        </div>
      </div>
    </div>
  );
}

function IconComp({ icon: Icon }: { icon: React.ComponentType<{ className?: string }> }) {
  return <Icon className="h-4 w-4 shrink-0" />;
}
