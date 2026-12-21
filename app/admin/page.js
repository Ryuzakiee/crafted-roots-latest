import { createAdminClient } from '@/lib/supabase/admin';
import { formatINR } from '@/lib/utils';
import Link from 'next/link';
import {
  DollarSign,
  ShoppingBag,
  AlertTriangle,
  Package,
  ArrowRight,
  Clock,
  CheckCircle2,
  Star,
  Sparkles
} from 'lucide-react';

export const revalidate = 0; // Live server-rendered data

async function getDashboardMetrics() {
  try {
    const supabase = createAdminClient();
    const [ordersRes, productsRes, reviewsRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('products').select('*').order('stock', { ascending: true }),
      supabase.from('reviews').select('*').eq('is_approved', false)
    ]);

    const orders = ordersRes.data || [];
    const products = productsRes.data || [];
    const pendingReviews = reviewsRes.data || [];

    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const lowStockProducts = products.filter((p) => p.stock < 15);

    return {
      orders,
      products,
      pendingReviews,
      totalRevenue,
      lowStockProducts
    };
  } catch (e) {
    return {
      orders: [],
      products: [],
      pendingReviews: [],
      totalRevenue: 0,
      lowStockProducts: []
    };
  }
}

export default async function AdminDashboardPage() {
  const { orders, products, pendingReviews, totalRevenue, lowStockProducts } = await getDashboardMetrics();

  return (
    <div className="space-y-8 font-body">
      {/* Header */}
      <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Real-Time Store Control
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-bark">
            Admin Dashboard Overview
          </h1>
          <p className="text-xs text-ink-muted mt-1">Live metrics, real customer orders, and low-stock alerts.</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/products/new"
            className="px-5 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md"
          >
            + Add New Product
          </Link>
        </div>
      </div>

      {/* Live Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-paper p-5 rounded-3xl border border-sand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted">Total Lifetime Revenue</span>
            <div className="w-9 h-9 rounded-2xl bg-turmeric-light text-turmeric flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display font-black text-2xl text-bark">{formatINR(totalRevenue)}</p>
          <span className="text-[11px] text-turmeric-dark font-semibold">From Real Verified Orders</span>
        </div>

        <div className="bg-paper p-5 rounded-3xl border border-sand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted">Total Live Orders</span>
            <div className="w-9 h-9 rounded-2xl bg-peacock-surface text-peacock flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display font-black text-2xl text-bark">{orders.length} Orders</p>
          <span className="text-[11px] text-peacock font-semibold">Real Store Purchases</span>
        </div>

        <div className="bg-paper p-5 rounded-3xl border border-sand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted">Total Craft Products</span>
            <div className="w-9 h-9 rounded-2xl bg-sand text-bark flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display font-black text-2xl text-bark">{products.length} SKUs</p>
          <span className="text-[11px] text-ink-muted font-semibold">Active Catalog Items</span>
        </div>

        <div className="bg-paper p-5 rounded-3xl border border-sand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted">Pending Reviews</span>
            <div className="w-9 h-9 rounded-2xl bg-vermilion-light text-vermilion flex items-center justify-center">
              <Star className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display font-black text-2xl text-bark">{pendingReviews.length} Reviews</p>
          <Link href="/admin/reviews" className="text-[11px] text-vermilion font-bold hover:underline block">
            Moderate Queue →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Real Customer Orders Table */}
        <div className="lg:col-span-8 bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-sand-border">
            <h3 className="font-display font-bold text-lg text-bark">Recent Live Orders</h3>
            <Link href="/admin/orders" className="text-xs font-bold text-turmeric-dark hover:underline flex items-center gap-1">
              View All Orders <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <ShoppingBag className="w-8 h-8 text-ink-light mx-auto" />
              <p className="font-display font-bold text-base text-bark">No Orders Placed Yet</p>
              <p className="text-xs text-ink-muted">Customer checkout orders will appear here automatically in real time.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-sand-border text-ink-muted font-bold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Order #</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Total Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border">
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="hover:bg-sand/60 transition">
                      <td className="py-3 px-3 font-mono font-bold text-bark">{order.order_number}</td>
                      <td className="py-3 px-3 font-semibold text-bark">{order.shipping_address?.full_name || 'Customer'}</td>
                      <td className="py-3 px-3 font-bold text-bark">{formatINR(order.total_amount)}</td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-pill font-bold text-[10px] uppercase bg-turmeric-light text-turmeric-dark">
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="px-3 py-1 bg-sand text-bark font-bold text-[11px] rounded-pill border border-sand-border hover:bg-turmeric-surface hover:text-turmeric-dark"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-4 bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-sand-border">
            <AlertTriangle className="w-5 h-5 text-turmeric" />
            <h3 className="font-display font-bold text-base text-bark">Low-Stock Inventory Alerts</h3>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="py-6 text-center text-xs text-ink-muted">
              ✨ All products have sufficient inventory stock.
            </div>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {lowStockProducts.map((p) => (
                <div key={p.id} className="p-3 bg-sand rounded-2xl border border-sand-border flex items-center justify-between text-xs">
                  <div className="min-w-0 pr-2">
                    <h4 className="font-bold text-bark truncate">{p.name}</h4>
                    <span className="text-[11px] text-ink-muted">Stock: <strong className="text-vermilion">{p.stock} units</strong></span>
                  </div>
                  <Link
                    href={`/admin/products/new?editId=${p.id}`}
                    className="px-3 py-1 bg-turmeric text-white font-bold text-[10px] rounded-pill hover:bg-turmeric-dark transition shrink-0"
                  >
                    Update
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
