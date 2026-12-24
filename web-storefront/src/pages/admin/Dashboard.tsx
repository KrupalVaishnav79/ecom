import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '@/lib/api';
import { formatINR } from '@/lib/cart';
import { formatOrderNo } from '@/lib/utils';
import { IndianRupee, Package, ShoppingBag, Users, ArrowUpRight, Plus, Settings } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0, totalCustomers: 0, totalProducts: 0 });
  const [orders, setOrders] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminApi.getStats(), adminApi.getOrders()])
      .then(([s, o]) => {
        setStats(s);
        setOrders((o.orders || []).slice(0, 6));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { idx: '01', name: 'TOTAL REVENUE', value: formatINR(stats.totalRevenue), icon: IndianRupee },
    { idx: '02', name: 'TOTAL ORDERS', value: stats.totalOrders, icon: ShoppingBag },
    { idx: '03', name: 'CUSTOMERS', value: stats.totalCustomers, icon: Users },
    { idx: '04', name: 'PRODUCTS', value: stats.totalProducts, icon: Package },
  ];

  return (
    <div className="space-y-6">
      {/* Quick Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-mono-hud text-[11px] text-[#9b978e]">(01) SYSTEM TELEMETRY</div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ff4f1f] px-4 py-2 font-mono-hud text-[10px] font-bold text-[#0a0a0b] hover:brightness-110 transition"
          >
            <Plus className="h-3.5 w-3.5" /> MANAGE PRODUCTS
          </Link>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2a2b2f] bg-[#131315] px-4 py-2 font-mono-hud text-[10px] text-[#ece8df] hover:border-[#ff4f1f] transition"
          >
            ORDERS <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/admin/settings"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2a2b2f] bg-[#131315] px-4 py-2 font-mono-hud text-[10px] text-[#ece8df] hover:border-[#ff4f1f] transition"
          >
            <Settings className="h-3.5 w-3.5" /> HERO &amp; BANNERS
          </Link>
        </div>
      </div>

      {/* 4-Column Volans Telemetry Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.name} className="rounded-2xl border border-[#2a2b2f] bg-[#131315] p-5 hover:border-[#ff4f1f] transition">
            <div className="h-1 w-8 bg-[#ff4f1f] mb-4" />
            <div className="flex items-center justify-between">
              <span className="font-mono-hud text-[10px] text-[#9b978e]">
                {c.idx} · {c.name}
              </span>
              <c.icon className="h-4 w-4 text-[#ff4f1f]" />
            </div>
            <div className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#ece8df]">
              {loading ? '—' : c.value}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-2xl border border-[#2a2b2f] bg-[#131315] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#2a2b2f] px-6 py-4">
          <div>
            <div className="font-mono-hud text-[10px] text-[#ff4f1f]">(02) LIVE FEED</div>
            <h2 className="font-display text-lg font-extrabold uppercase text-[#ece8df]">RECENT ORDERS</h2>
          </div>
          <Link to="/admin/orders" className="font-mono-hud text-[10px] text-[#9b978e] hover:text-[#ff4f1f] transition">
            VIEW ALL →
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12 font-mono-hud text-xs text-[#9b978e]">LOADING ORDERS...</div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center font-mono-hud text-xs text-[#9b978e]">NO ORDERS YET</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-[#2a2b2f] bg-[#0a0a0b]/50 text-left font-mono-hud text-[10px] text-[#9b978e]">
                  <th className="px-6 py-3.5">ORDER ID</th>
                  <th className="px-6 py-3.5">CUSTOMER</th>
                  <th className="px-6 py-3.5">ITEMS</th>
                  <th className="px-6 py-3.5">TOTAL</th>
                  <th className="px-6 py-3.5">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {(orders as Record<string, unknown>[]).map((o) => (
                  <tr key={String(o._id)} className="border-b border-[#2a2b2f]/60 hover:bg-[#1b1c1f]/50 transition">
                    <td className="px-6 py-3.5 font-mono text-xs text-[#ece8df]">
                      <Link to={`/admin/orders/${String(o._id)}`} className="hover:text-[#ff4f1f]">
                        #{formatOrderNo(o.orderNumber) || String(o._id).slice(-8).toUpperCase()}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-[#ece8df]">
                        {String((o.shippingAddress as Record<string, string>)?.fullName || 'N/A')}
                      </div>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-[#9b978e]">
                      {String((o.orderItems as unknown[])?.length || 0)} UNIT(S)
                    </td>
                    <td className="px-6 py-3.5 font-mono font-bold text-[#ff4f1f]">
                      {formatINR(Number(o.totalPrice) || 0)}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-3 py-0.5 font-mono-hud text-[9px] font-bold ${
                          o.status === 'delivered'
                            ? 'bg-[#ff4f1f]/15 text-[#ff4f1f]'
                            : o.status === 'shipped'
                              ? 'bg-blue-500/15 text-blue-400'
                              : o.status === 'cancelled'
                                ? 'bg-red-500/15 text-red-400'
                                : 'bg-[#2a2b2f] text-[#ece8df]'
                        }`}
                      >
                        {String(o.status).toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
