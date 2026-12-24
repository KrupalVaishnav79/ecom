import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  User,
  ShoppingCart,
  ChevronDown,
  LogOut,
  Settings,
  Package,
  Menu,
  X,
  ExternalLink,
  Phone,
  MessageCircle,
  Heart,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useCart, formatINR } from '@/lib/cart';
import { fetchCategories } from '@/data/products';
import { getImageUrl } from '@/lib/utils';
import api from '@/lib/api';
import type { Product } from '@/types';

function ConstellationMark() {
  return (
    <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" fill="none" aria-hidden="true">
      <path d="M5 19L11 9L19 13L23 6" stroke="#3d3e43" strokeWidth="1.2" />
      <path d="M11 9L14 22L19 13" stroke="#3d3e43" strokeWidth="1.2" />
      <circle cx="5" cy="19" r="2" fill="#ece8df" />
      <circle cx="11" cy="9" r="2" fill="#ece8df" />
      <circle cx="19" cy="13" r="2" fill="#ece8df" />
      <circle cx="14" cy="22" r="2" fill="#ece8df" />
      <circle cx="23" cy="6" r="2.4" fill="#ff4f1f" />
    </svg>
  );
}

export default function Layout() {
  const { user, logout, isStaff } = useAuth();
  const { count, open: openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [footerData, setFooterData] = useState<{
    social_links: { platform: string; url: string; active: boolean }[];
    custom_footer_links: { label: string; href: string }[];
  }>({ social_links: [], custom_footer_links: [] });
  const [storeInfo, setStoreInfo] = useState<Record<string, unknown>>({});
  const [storePhones, setStorePhones] = useState<{ label: string; number: string }[]>([]);
  const [condition, setCondition] = useState(() => localStorage.getItem('primex_condition') || 'refurbished');
  const [searchFocused, setSearchFocused] = useState(false);
  const [alertEmail, setAlertEmail] = useState('');
  const [alertSubscribed, setAlertSubscribed] = useState(false);
  const [istTime, setIstTime] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchCategories(condition).then(setCategories);
  }, [condition]);

  useEffect(() => {
    api.get('/products').then(({ data }) => setAllProducts(Array.isArray(data) ? data : [])).catch(() => {});
  }, []);

  useEffect(() => {
    api.get('/settings/public/footer').then(({ data }) => {
      if (data) setFooterData(data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    api.get('/settings/public/store-info').then(({ data }) => {
      if (data) {
        setStoreInfo(data);
        try {
          const raw = Array.isArray(data.store_phones) ? data.store_phones : JSON.parse(data.store_phones || '[]');
          setStorePhones(
            (Array.isArray(raw) ? raw : []).map((p: unknown) =>
              typeof p === 'string' ? { label: '', number: p } : (p as { label: string; number: string })
            )
          );
        } catch {
          setStorePhones([]);
        }
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime('LIVE IST');
      }
    };
    updateClock();
    const id = setInterval(updateClock, 30000);
    return () => clearInterval(id);
  }, []);

  const catsWithCondition = categories.filter((c) =>
    allProducts.some((p) => p.category === c && p.condition === condition)
  );
  const safeCats = Array.isArray(catsWithCondition) ? catsWithCondition : [];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.subCategory?.toLowerCase().includes(q)
    );
  }, [searchQuery, allProducts]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getWhatsAppUrl = () => {
    let wa = String(storeInfo.store_whatsapp || storeInfo.store_phone || '9911652153').replace(/[^\d]/g, '');
    if (wa.startsWith('91')) wa = wa.slice(2);
    const msg = user
      ? `Hi, I'm ${user.name}. I need help with PrimeX PC products.`
      : 'Hi, I need help with PrimeX PC products.';
    return `https://wa.me/91${wa}?text=${encodeURIComponent(msg)}`;
  };

  const contactPhones = (
    storePhones.length > 0 ? storePhones : [{ label: 'Call Store', number: String(storeInfo.store_phone || '9911652153') }]
  ).filter((p) => String(p.number || '').replace(/\D/g, '').length >= 10);

  const handleSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setSearchFocused(false);
      setSearchOpen(false);
      navigate(`/category/all?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const switchCondition = (c: 'new' | 'refurbished') => {
    setCondition(c);
    localStorage.setItem('primex_condition', c);
    navigate(`/category/all?condition=${c}`, { replace: location.pathname.includes('/category/') });
  };

  const activeSocialLinks = footerData.social_links.filter((s) => s.active && /^https?:\/\//i.test(s.url));

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-[#ece8df] flex flex-col overflow-x-hidden max-w-full">
      {/* Top Floating Telemetry + Pill Navbar */}
      <div className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2 pointer-events-none">
        <header className="pointer-events-auto mx-auto max-w-[1380px] rounded-full border border-[#2a2b2f] bg-[#131315]/92 backdrop-blur-md shadow-[0_16px_40px_-12px_rgba(0,0,0,0.85)] px-4 sm:px-6 py-2.5">
          <div className="flex items-center justify-between gap-3">
            {/* Left: Brand */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden rounded-full border border-[#2a2b2f] p-2 text-[#9b978e] hover:border-[#ff4f1f] hover:text-[#ece8df] transition"
                aria-label="Toggle Menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
                <ConstellationMark />
                <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#ece8df] uppercase">
                  PRIMEX<span className="text-[#ff4f1f]">.</span>
                </span>
              </Link>
            </div>

            {/* Center: Bracketed Mono Nav Links */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 shrink-0">
              {[
                { label: '[ SHOP ]', to: `/category/all?condition=${condition}` },
                { label: '[ CATEGORIES ]', to: '/categories' },
                { label: '[ SELL PC ]', to: '/sell' },
                { label: '[ ORDERS ]', to: '/orders' },
                { label: '[ CONTACT ]', to: '/contact' },
                ...(isStaff ? [{ label: '[ ADMIN ]', to: '/admin' }] : []),
              ].map((item) => {
                const active = location.pathname === item.to.split('?')[0];
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`font-mono-hud whitespace-nowrap shrink-0 px-2.5 xl:px-3 py-1.5 text-[10px] xl:text-[11px] tracking-[0.08em] rounded-full transition ${
                      active
                        ? 'text-[#ff4f1f] bg-[#ff4f1f]/10'
                        : 'text-[#9b978e] hover:text-[#ece8df]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Condition Toggle + Search + Account + Cart */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Compact Condition Pill */}
              <div className="hidden sm:flex items-center rounded-full border border-[#2a2b2f] bg-[#0a0a0b] p-0.5">
                {(['new', 'refurbished'] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => switchCondition(c)}
                    className={`font-mono-hud px-2.5 py-1 text-[10px] rounded-full transition ${
                      condition === c
                        ? 'bg-[#ff4f1f] text-[#0a0a0b] font-bold'
                        : 'text-[#9b978e] hover:text-[#ece8df]'
                    }`}
                  >
                    {c === 'new' ? 'NEW' : 'REFURB'}
                  </button>
                ))}
              </div>

              {/* Search Toggle */}
              <button
                onClick={() => {
                  setSearchOpen(!searchOpen);
                  setTimeout(() => setSearchFocused(true), 50);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#2a2b2f] bg-[#0a0a0b] text-[#9b978e] hover:border-[#ff4f1f] hover:text-[#ece8df] transition"
                aria-label="Search products"
              >
                <Search className="h-4 w-4" />
              </button>

              {/* Cart Drawer Trigger */}
              <button
                onClick={openCart}
                className="relative flex h-9 items-center gap-2 rounded-full border border-[#2a2b2f] bg-[#0a0a0b] px-3 text-[#ece8df] hover:border-[#ff4f1f] transition"
                aria-label="Open Cart"
              >
                <ShoppingCart className="h-4 w-4 text-[#ece8df]" />
                <span className="font-mono-hud text-[10px] hidden sm:inline">CART</span>
                {count > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#ff4f1f] px-1 font-mono text-[10px] font-bold text-[#0a0a0b]">
                    {count > 99 ? '99+' : count}
                  </span>
                )}
              </button>

              {/* User Account */}
              {user ? (
                <div className="relative group hidden md:block">
                  <button className="flex items-center gap-1.5 rounded-full border border-[#2a2b2f] bg-[#0a0a0b] px-3 py-1.5 font-mono-hud text-[10px] text-[#ece8df] hover:border-[#ff4f1f] transition">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#ff4f1f] text-[9px] font-bold text-[#0a0a0b]">
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                    <span className="max-w-[80px] truncate">{user.name}</span>
                    <ChevronDown className="h-3 w-3 text-[#9b978e]" />
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-[#2a2b2f] bg-[#131315] shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50 overflow-hidden">
                    <div className="border-b border-[#2a2b2f] px-4 py-3">
                      <p className="text-xs font-bold text-[#ece8df]">{user.name}</p>
                      <p className="text-[11px] text-[#9b978e] truncate">{user.email}</p>
                    </div>
                    <div className="py-1.5">
                      <Link to="/profile" className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#ece8df] hover:bg-[#1b1c1f] hover:text-[#ff4f1f] transition">
                        <User className="h-3.5 w-3.5" /> Profile &amp; Wishlist
                      </Link>
                      <Link to="/orders" className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#ece8df] hover:bg-[#1b1c1f] hover:text-[#ff4f1f] transition">
                        <Package className="h-3.5 w-3.5" /> My Orders
                      </Link>
                      {isStaff && (
                        <Link to="/admin" className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#ece8df] hover:bg-[#1b1c1f] hover:text-[#ff4f1f] transition">
                          <Settings className="h-3.5 w-3.5" /> Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={logout}
                        className="flex w-full items-center gap-2.5 px-4 py-2 text-xs text-red-400 hover:bg-red-500/10 transition"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  to="/auth"
                  className="hidden md:inline-flex items-center rounded-full bg-[#ff4f1f] px-4 py-1.5 font-mono-hud text-[10px] font-bold text-[#0a0a0b] hover:brightness-110 transition"
                >
                  SIGN IN
                </Link>
              )}
              <Link to={user ? '/profile' : '/auth'} className="md:hidden flex h-9 w-9 items-center justify-center rounded-full border border-[#2a2b2f] bg-[#0a0a0b] text-[#ece8df]">
                <User className={`h-4 w-4 ${user ? 'text-[#ff4f1f]' : ''}`} />
              </Link>
            </div>
          </div>

          {/* Expandable Search Bar */}
          {searchOpen && (
            <div ref={searchRef} className="mt-3 pt-3 border-t border-[#2a2b2f] relative animate-slide-down">
              <div className="relative flex items-center">
                <Search className="absolute left-4 h-4 w-4 text-[#9b978e] pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  onFocus={() => setSearchFocused(true)}
                  onKeyDown={handleSearchKey}
                  placeholder="SEARCH GPUS, CPUS, CUSTOM RIGS, COMPONENTS..."
                  className="h-11 w-full rounded-full border border-[#2a2b2f] bg-[#0a0a0b] pl-11 pr-20 font-mono text-xs text-[#ece8df] placeholder:text-[#5c5a55] outline-none focus:border-[#ff4f1f]"
                />
                <button
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="absolute right-2 rounded-full px-3 py-1 font-mono-hud text-[10px] text-[#9b978e] hover:text-[#ece8df]"
                >
                  ESC
                </button>
              </div>

              {searchQuery.trim() && searchFocused && (
                <div className="mt-2 rounded-2xl border border-[#2a2b2f] bg-[#131315] shadow-2xl max-h-80 overflow-y-auto z-50">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-6 text-center font-mono-hud text-[11px] text-[#9b978e]">
                      NO MATCHING HARDWARE FOUND
                    </div>
                  ) : (
                    <>
                      {searchResults.slice(0, 8).map((p) => (
                        <Link
                          key={p._id}
                          to={`/product/${p._id}`}
                          onClick={() => {
                            setSearchQuery('');
                            setSearchFocused(false);
                            setSearchOpen(false);
                          }}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-[#1b1c1f] transition border-b border-[#2a2b2f]/60 last:border-0"
                        >
                          <div className="h-11 w-11 rounded-lg bg-dot-matrix border border-[#2a2b2f] flex items-center justify-center overflow-hidden shrink-0">
                            {p.images?.[0] ? (
                              <img src={getImageUrl(p.images[0])} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <Package className="h-4 w-4 text-[#5c5a55]" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#ece8df] truncate">{p.name}</p>
                            <p className="font-mono-hud text-[10px] text-[#9b978e]">
                              {p.category} · {p.condition}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-mono text-xs font-bold text-[#ff4f1f]">
                              {formatINR(p.salePrice || p.price)}
                            </p>
                            {p.salePrice && p.salePrice > 0 ? (
                              <p className="font-mono text-[10px] text-[#5c5a55] line-through">
                                {formatINR(p.price)}
                              </p>
                            ) : null}
                          </div>
                        </Link>
                      ))}
                      {searchResults.length > 8 && (
                        <Link
                          to={`/category/all?search=${encodeURIComponent(searchQuery.trim())}`}
                          onClick={() => {
                            setSearchFocused(false);
                            setSearchOpen(false);
                          }}
                          className="flex items-center justify-center gap-2 px-4 py-3 font-mono-hud text-[10px] text-[#ff4f1f] hover:bg-[#1b1c1f] border-t border-[#2a2b2f]"
                        >
                          <ExternalLink className="h-3 w-3" /> VIEW ALL {searchResults.length} RESULTS
                        </Link>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </header>

        {/* Sub-bar: Quick Category Strip on Desktop */}
        {safeCats.length > 0 && (
          <div className="pointer-events-auto mx-auto max-w-[1380px] mt-1.5 hidden md:flex items-center justify-center gap-1.5 overflow-x-auto hide-scrollbar px-2">
            {[`/category/all?condition=${condition}`, ...safeCats.slice(0, 10).map((c) => `/category/${encodeURIComponent(c)}?condition=${condition}`)].map((to) => {
              let label: string;
              try {
                label = to.startsWith('/category/all')
                  ? 'ALL HARDWARE'
                  : decodeURIComponent(to.split('/category/')[1].split('?')[0]);
              } catch {
                label = 'ALL';
              }
              const isActive = location.pathname === to.split('?')[0];
              return (
                <Link
                  key={to}
                  to={to}
                  className={`shrink-0 rounded-full border px-3 py-1 font-mono-hud text-[10px] transition ${
                    isActive
                      ? 'border-[#ff4f1f] bg-[#ff4f1f]/15 text-[#ff4f1f]'
                      : 'border-[#2a2b2f]/80 bg-[#131315]/80 text-[#9b978e] hover:border-[#3d3e43] hover:text-[#ece8df]'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile Fullscreen Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-[#0a0a0b]/98 backdrop-blur-md lg:hidden flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-[#2a2b2f]">
            <Link to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2">
              <ConstellationMark />
              <span className="font-display font-extrabold tracking-tight uppercase text-[#ece8df]">
                PRIMEX<span className="text-[#ff4f1f]">.</span>
              </span>
            </Link>
            <button
              onClick={() => setMenuOpen(false)}
              className="rounded-full border border-[#2a2b2f] p-2 text-[#9b978e] hover:text-[#ece8df]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            <div>
              <div className="mb-2 font-mono-hud text-[10px] text-[#9b978e]">CONDITION</div>
              <div className="grid grid-cols-2 gap-2">
                {(['new', 'refurbished'] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      switchCondition(c);
                      setMenuOpen(false);
                    }}
                    className={`rounded-full border py-2.5 font-mono-hud text-[11px] font-bold transition ${
                      condition === c
                        ? 'border-[#ff4f1f] bg-[#ff4f1f] text-[#0a0a0b]'
                        : 'border-[#2a2b2f] bg-[#131315] text-[#9b978e]'
                    }`}
                  >
                    {c.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 font-mono-hud text-[10px] text-[#9b978e]">NAVIGATION</div>
              <div className="space-y-1.5">
                {[
                  { label: 'ALL PRODUCTS', to: `/category/all?condition=${condition}` },
                  { label: 'ALL CATEGORIES', to: '/categories' },
                  { label: 'SELL YOUR PC / GPU', to: '/sell' },
                  { label: 'MY ORDERS', to: '/orders' },
                  { label: 'CONTACT SUPPORT', to: '/contact' },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-[#2a2b2f] bg-[#131315] px-4 py-3 font-mono-hud text-xs text-[#ece8df] hover:border-[#ff4f1f]"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#ff4f1f]" />
                  </Link>
                ))}
              </div>
            </div>

            {safeCats.length > 0 && (
              <div>
                <div className="mb-2 font-mono-hud text-[10px] text-[#9b978e]">CATEGORIES</div>
                <div className="grid grid-cols-2 gap-2">
                  {safeCats.map((c) => (
                    <Link
                      key={c}
                      to={`/category/${encodeURIComponent(c)}?condition=${condition}`}
                      onClick={() => setMenuOpen(false)}
                      className="truncate rounded-xl border border-[#2a2b2f] bg-[#131315] px-3 py-2.5 text-xs font-medium text-[#ece8df] hover:border-[#ff4f1f]"
                    >
                      {c}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-[#2a2b2f] pt-4">
              {user ? (
                <div className="space-y-2">
                  <div className="rounded-xl border border-[#2a2b2f] bg-[#131315] p-3">
                    <p className="text-sm font-bold text-[#ece8df]">{user.name}</p>
                    <p className="text-xs text-[#9b978e] truncate">{user.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl border border-[#2a2b2f] px-4 py-2.5 font-mono-hud text-xs text-[#ece8df]"
                  >
                    PROFILE &amp; WISHLIST
                  </Link>
                  {isStaff && (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-xl border border-[#ff4f1f]/40 bg-[#ff4f1f]/10 px-4 py-2.5 font-mono-hud text-xs text-[#ff4f1f]"
                    >
                      ADMIN PANEL
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="w-full rounded-xl border border-red-500/30 px-4 py-2.5 font-mono-hud text-xs text-red-400 text-left"
                  >
                    SIGN OUT
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-full bg-[#ff4f1f] py-3 text-center font-mono-hud text-xs font-bold text-[#0a0a0b]"
                >
                  SIGN IN / REGISTER
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden">
        <Outlet />
      </main>

      {/* Volans-Inspired Rounded Dark Footer */}
      <footer className="px-3 sm:px-6 pb-6 pt-12">
        <div className="mx-auto max-w-[1380px] rounded-3xl border border-[#2a2b2f] bg-[#131315] p-6 sm:p-10 lg:p-14">
          {/* Top Row: Drop Alerts + 3 Link Columns */}
          <div className="grid gap-10 lg:grid-cols-12 pb-10 border-b border-[#2a2b2f]">
            <div className="lg:col-span-5">
              <div className="font-mono-hud text-[11px] text-[#ff4f1f] mb-2">( DROP ALERTS )</div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#ece8df]">
                STAY ON THE RIG LIST
              </h3>
              <p className="mt-2 text-sm text-[#9b978e] max-w-md">
                Get notified on limited GPU drops, custom rig builds, and flash deals across India.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (alertEmail.trim()) {
                    setAlertSubscribed(true);
                    setAlertEmail('');
                  }
                }}
                className="mt-5 flex flex-col sm:flex-row gap-2 max-w-md"
              >
                <input
                  type="email"
                  required
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  placeholder="ENTER YOUR EMAIL"
                  className="h-11 flex-1 rounded-full border border-[#2a2b2f] bg-[#0a0a0b] px-4 font-mono text-xs text-[#ece8df] placeholder:text-[#5c5a55] outline-none focus:border-[#ff4f1f]"
                />
                <button
                  type="submit"
                  className="h-11 rounded-full bg-[#ff4f1f] px-6 font-mono-hud text-[11px] font-bold text-[#0a0a0b] hover:brightness-110 transition shrink-0"
                >
                  {alertSubscribed ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div>
                <div className="font-mono-hud text-[11px] text-[#9b978e] mb-4">SHOP</div>
                <ul className="space-y-2.5 text-sm text-[#ece8df]/85">
                  <li><Link to={`/category/all?condition=${condition}`} className="hover:text-[#ff4f1f] transition">All Products</Link></li>
                  <li><Link to="/categories" className="hover:text-[#ff4f1f] transition">Categories</Link></li>
                  <li><Link to="/category/GPU?condition=refurbished" className="hover:text-[#ff4f1f] transition">Refurbished GPUs</Link></li>
                  <li><Link to="/sell" className="hover:text-[#ff4f1f] transition">Sell Your Hardware</Link></li>
                </ul>
              </div>
              <div>
                <div className="font-mono-hud text-[11px] text-[#9b978e] mb-4">PRIMEX</div>
                <ul className="space-y-2.5 text-sm text-[#ece8df]/85">
                  <li><Link to="/orders" className="hover:text-[#ff4f1f] transition">Track Orders</Link></li>
                  <li><Link to="/sell/status" className="hover:text-[#ff4f1f] transition">Buyback Status</Link></li>
                  <li><Link to="/contact" className="hover:text-[#ff4f1f] transition">Contact Us</Link></li>
                  <li><Link to="/sitemap" className="hover:text-[#ff4f1f] transition">Sitemap</Link></li>
                </ul>
              </div>
              <div>
                <div className="font-mono-hud text-[11px] text-[#9b978e] mb-4">SUPPORT</div>
                <ul className="space-y-2.5 text-sm text-[#ece8df]/85">
                  {contactPhones.slice(0, 2).map((p, idx) => (
                    <li key={idx}>
                      <a href={`tel:+91${String(p.number).replace(/[^\d]/g, '')}`} className="hover:text-[#ff4f1f] transition flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-[#ff4f1f]" /> +91 {String(p.number).replace(/[^\d]/g, '')}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href={getWhatsAppUrl()} target="_blank" rel="noreferrer" className="hover:text-[#ff4f1f] transition flex items-center gap-1.5">
                      <MessageCircle className="h-3.5 w-3.5 text-[#ff4f1f]" /> WhatsApp Desk
                    </a>
                  </li>
                  {footerData.custom_footer_links.slice(0, 3).map((l, i) => (
                    <li key={i}>
                      <Link to={l.href} className="hover:text-[#ff4f1f] transition">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Telemetry Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-6 border-b border-[#2a2b2f] font-mono-hud text-[11px] text-[#9b978e]">
            <div className="flex items-center gap-4">
              <span>INDIA · {istTime}</span>
              <span className="inline-flex items-center gap-2 text-[#ece8df]">
                <span className="h-2 w-2 rounded-full bg-[#ff4f1f] animate-pulse-dot" />
                ALL SYSTEMS NORMAL
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {activeSocialLinks.length > 0 ? (
                activeSocialLinks.map((s, i) => (
                  <a
                    key={i}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#ff4f1f] transition"
                  >
                    {s.platform.toUpperCase()}
                  </a>
                ))
              ) : (
                <>
                  <Link to="/contact" className="hover:text-[#ff4f1f] transition">SUPPORT</Link>
                  <a href={getWhatsAppUrl()} target="_blank" rel="noreferrer" className="hover:text-[#ff4f1f] transition">WHATSAPP</a>
                </>
              )}
            </div>
          </div>

          {/* Giant Wordmark */}
          <div className="py-8 overflow-hidden select-none">
            <div className="font-display text-[15vw] sm:text-[11vw] lg:text-[138px] font-extrabold leading-[0.85] tracking-tighter text-[#ece8df]/95 uppercase text-center">
              PRIMEX PC
            </div>
          </div>

          {/* Bottom Copyright Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#2a2b2f] font-mono-hud text-[10px] text-[#5c5a55]">
            <div>© 2021–{new Date().getFullYear()} PRIMEX TECHNOLOGIES · PAN INDIA DELIVERY</div>
            <div className="flex items-center gap-4">
              <Link to="/sitemap" className="hover:text-[#ece8df] transition">SITEMAP</Link>
              <Link to="/contact" className="hover:text-[#ece8df] transition">HELP</Link>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="text-[#ece8df] hover:text-[#ff4f1f] transition"
              >
                [ BACK TO TOP ]
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Support Button */}
      <a
        href={getWhatsAppUrl()}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[#2a2b2f] bg-[#131315] text-[#ff4f1f] shadow-[0_10px_30px_rgba(0,0,0,0.7)] hover:border-[#ff4f1f] hover:bg-[#ff4f1f] hover:text-[#0a0a0b] transition-all duration-200"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
    </div>
  );
}

export function SocialIcon({ platform }: { platform: string }) {
  const p = platform.toLowerCase();
  if (p === 'whatsapp') return <MessageCircle className="h-4 w-4" />;
  return <Heart className="h-4 w-4" />;
}
