import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Users,
  LogOut,
  Settings,
  Percent,
  Tag,
  Menu,
  X,
  FileText,
  Coins,
  PackagePlus,
  FileSpreadsheet,
  ScrollText,
  HelpCircle,
  Boxes,
  BarChart3,
  ChevronDown,
  ImageUp,
  ArrowUpRight,
} from 'lucide-react';
import { useEffect, useState } from 'react';

type NavItem = { path: string; label: string; icon: typeof Package; end?: boolean };
type NavGroup = { label: string; icon: typeof Package; items: NavItem[] };

const GROUPS: NavGroup[] = [
  {
    label: 'Catalog',
    icon: Package,
    items: [
      { path: '/admin/products', label: 'Products', icon: Tag },
      { path: '/admin/stock', label: 'Quick Stock', icon: Boxes },
      { path: '/admin/categories', label: 'Categories', icon: Tag },
    ],
  },
  {
    label: 'Orders',
    icon: ClipboardList,
    items: [
      { path: '/admin/orders', label: 'Orders', icon: ClipboardList },
      { path: '/admin/invoices', label: 'Invoices', icon: FileSpreadsheet },
      { path: '/admin/missed-orders', label: 'Missed Orders', icon: PackagePlus },
    ],
  },
  {
    label: 'Customers',
    icon: Users,
    items: [{ path: '/admin/customers', label: 'Customers', icon: Users }],
  },
  {
    label: 'Sell',
    icon: Coins,
    items: [
      { path: '/admin/sell', label: 'Sell Leads', icon: Coins },
      { path: '/admin/sell/products', label: 'Sell Products', icon: Package },
    ],
  },
  {
    label: 'Reports',
    icon: BarChart3,
    items: [{ path: '/admin/reports', label: 'Reports', icon: BarChart3 }],
  },
  {
    label: 'Finance',
    icon: Percent,
    items: [{ path: '/admin/gst', label: 'GST', icon: Percent }],
  },
  {
    label: 'Content',
    icon: FileText,
    items: [{ path: '/admin/pages', label: 'Pages', icon: FileText }],
  },
  {
    label: 'System',
    icon: Settings,
    items: [
      { path: '/admin/settings', label: 'Settings', icon: Settings },
      { path: '/admin/bots', label: 'Bots', icon: Coins },
      { path: '/admin/logs', label: 'Logs', icon: ScrollText },
      { path: '/admin/uploads', label: 'Uploads Check', icon: ImageUp },
      { path: '/admin/help', label: 'Help', icon: HelpCircle },
    ],
  },
];

const DASHBOARD: NavItem = { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true };

const ROLE_GROUPS: Record<string, string[]> = {
  admin: GROUPS.map((g) => g.label),
  ca: ['Orders', 'Reports', 'Finance'],
  shipping: ['Orders'],
};
const ROLE_ITEMS: Record<string, Record<string, string[]>> = {
  ca: { Orders: ['/admin/orders', '/admin/invoices'], System: ['/admin/help'] },
  shipping: { Orders: ['/admin/orders', '/admin/missed-orders'], System: ['/admin/help'] },
};

const roleLabel: Record<string, string> = {
  admin: 'ADMIN CONSOLE',
  ca: 'CA PORTAL',
  shipping: 'SHIPPING DESK',
};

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

export default function AdminLayout() {
  const { user, logout, isAdmin, isCA, isShipping } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>([]);

  const role = isAdmin ? 'admin' : isCA ? 'ca' : isShipping ? 'shipping' : '';
  const allowedGroups = GROUPS.filter((g) => ROLE_GROUPS[role]?.includes(g.label))
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => !ROLE_ITEMS[role]?.[g.label] || ROLE_ITEMS[role][g.label].includes(i.path)),
    }))
    .filter((g) => g.items.length > 0);

  const isActive = (item: NavItem) =>
    item.end ? location.pathname === item.path : location.pathname.startsWith(item.path);

  useEffect(() => {
    for (const g of allowedGroups) {
      if (g.items.some((i) => isActive(i))) {
        setOpenGroups((prev) => (prev.includes(g.label) ? prev : [...prev, g.label]));
      }
    }
  }, [location.pathname]);

  const toggleGroup = (label: string) =>
    setOpenGroups((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const activeLabel = isActive(DASHBOARD)
    ? DASHBOARD.label
    : allowedGroups.flatMap((g) => g.items).find((i) => isActive(i))?.label || 'Dashboard';

  return (
    <div className="flex min-h-screen bg-[#0a0a0b] text-[#ece8df] relative">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 shrink-0 flex-col border-r border-[#2a2b2f] bg-[#131315] transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#2a2b2f] px-5 py-4">
          <Link to="/admin" className="flex items-center gap-2.5">
            <ConstellationMark />
            <div>
              <div className="font-display text-sm font-extrabold uppercase tracking-tight text-[#ece8df]">
                PRIMEX<span className="text-[#ff4f1f]">.</span>
              </div>
              <div className="font-mono-hud text-[9px] text-[#ff4f1f]">{roleLabel[user?.role || ''] || 'STAFF'}</div>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-full border border-[#2a2b2f] p-1.5 text-[#9b978e] hover:text-[#ece8df]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
          <Link
            to={DASHBOARD.path}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 rounded-full px-4 py-2.5 font-mono-hud text-[11px] transition ${
              isActive(DASHBOARD)
                ? 'bg-[#ff4f1f] text-[#0a0a0b] font-bold'
                : 'text-[#9b978e] hover:bg-[#1b1c1f] hover:text-[#ece8df]'
            }`}
          >
            <DASHBOARD.icon className="h-4 w-4" />
            {DASHBOARD.label}
          </Link>

          <div className="pt-2 border-t border-[#2a2b2f]/60 space-y-1">
            {allowedGroups.map((g) => {
              const open = openGroups.includes(g.label);
              const groupActive = g.items.some((i) => isActive(i));
              return (
                <div key={g.label}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(g.label)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2 font-mono-hud text-[10px] transition ${
                      groupActive ? 'text-[#ff4f1f]' : 'text-[#9b978e] hover:text-[#ece8df]'
                    }`}
                  >
                    <g.icon className="h-3.5 w-3.5" />
                    <span className="flex-1 text-left">[ {g.label} ]</span>
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="mt-1 space-y-0.5 pl-3 border-l border-[#2a2b2f] ml-5">
                      {g.items.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                            isActive(item)
                              ? 'bg-[#ff4f1f]/15 text-[#ff4f1f] border border-[#ff4f1f]/40'
                              : 'text-[#9b978e] hover:bg-[#1b1c1f] hover:text-[#ece8df]'
                          }`}
                        >
                          <item.icon className="h-3.5 w-3.5" />
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-[#2a2b2f] p-4 space-y-3 bg-[#0a0a0b]/40">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff4f1f] font-mono text-xs font-bold text-[#0a0a0b]">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-[#ece8df]">{user?.name}</p>
              <p className="truncate font-mono text-[10px] text-[#9b978e]">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#2a2b2f] bg-[#131315] px-3 py-2 font-mono-hud text-[10px] text-[#9b978e] hover:border-red-500/40 hover:text-red-400 transition"
          >
            <LogOut className="h-3.5 w-3.5" /> SIGN OUT
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 overflow-auto bg-grid-hud">
        <header className="sticky top-0 z-30 border-b border-[#2a2b2f] bg-[#0a0a0b]/90 backdrop-blur-md px-4 sm:px-6 py-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden rounded-full border border-[#2a2b2f] bg-[#131315] p-2 text-[#9b978e] hover:text-[#ece8df]"
              >
                {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <div>
                <div className="flex items-center gap-2 font-mono-hud text-[10px] text-[#ff4f1f]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff4f1f] animate-pulse-dot" />
                  PRIMEX TELEMETRY // ADMIN
                </div>
                <h1 className="font-display text-xl sm:text-2xl font-extrabold uppercase text-[#ece8df]">
                  {activeLabel}
                </h1>
              </div>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2a2b2f] bg-[#131315] px-4 py-2 font-mono-hud text-[10px] text-[#ece8df] hover:border-[#ff4f1f] hover:text-[#ff4f1f] transition"
            >
              VIEW STORE <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>
        <div className="p-4 sm:p-6 admin-hud">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
