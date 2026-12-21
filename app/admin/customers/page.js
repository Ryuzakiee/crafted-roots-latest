import { createAdminClient } from '@/lib/supabase/admin';
import { formatINR, getImageUrl } from '@/lib/utils';
import {
  Users,
  TrendingUp,
  ShoppingBag,
  Heart,
  AlertCircle,
  Award,
  CircleCheck,
  Star,
  Activity,
  DollarSign,
  Package
} from 'lucide-react';

export const revalidate = 0; // Dynamic real data

async function getCustomersAnalyticsData() {
  try {
    const supabase = createAdminClient();
    const [profilesRes, ordersRes, productsRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('products').select('*').order('created_at', { ascending: false })
    ]);

    const profiles = profilesRes.data || [];
    const orders = ordersRes.data || [];
    const products = productsRes.data || [];

    // Calculate customer spend tiers from real orders
    const spendMap = {};
    orders.forEach((o) => {
      if (o.user_id) {
        spendMap[o.user_id] = (spendMap[o.user_id] || 0) + Number(o.total_amount || 0);
      }
    });

    let vipCount = 0;
    let repeatCount = 0;
    let newCount = 0;

    Object.values(spendMap).forEach((spend) => {
      if (spend >= 5000) vipCount++;
      else if (spend >= 1500) repeatCount++;
      else newCount++;
    });

    // Extract purchased product counts
    const productSales = {};
    orders.forEach((o) => {
      if (Array.isArray(o.items)) {
        o.items.forEach((it) => {
          if (it.product_id || it.id) {
            const key = it.product_id || it.id;
            productSales[key] = (productSales[key] || 0) + (it.quantity || 1);
          }
        });
      }
    });

    const topDemanded = products
      .map((p) => ({ ...p, salesCount: productSales[p.id] || 0 }))
      .sort((a, b) => b.salesCount - a.salesCount)
      .slice(0, 3);

    const zeroPurchased = products.filter((p) => !productSales[p.id]);

    return {
      profiles,
      orders,
      products,
      vipCount,
      repeatCount,
      newCount,
      topDemanded,
      zeroPurchased
    };
  } catch (e) {
    return {
      profiles: [],
      orders: [],
      products: [],
      vipCount: 0,
      repeatCount: 0,
      newCount: 0,
      topDemanded: [],
      zeroPurchased: []
    };
  }
}

export default async function AdminCustomersAnalyticsPage() {
  const {
    profiles,
    orders,
    products,
    vipCount,
    repeatCount,
    newCount,
    topDemanded,
    zeroPurchased
  } = await getCustomersAnalyticsData();

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const avgOrderValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;

  return (
    <div className="space-y-8 font-body">
      {/* Header */}
      <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Customer Behavior & Demand Intelligence
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-bark">
            Real Customer & Demand Analytics
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Real-time analytics driven directly from customer registrations, actual orders, and live store activity.
          </p>
        </div>
      </div>

      {/* Online & Customer Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-paper p-5 rounded-3xl border border-sand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted">Registered Patrons</span>
            <div className="w-9 h-9 rounded-2xl bg-turmeric-light text-turmeric flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display font-black text-2xl text-bark">{profiles.length} Accounts</p>
          <span className="text-[11px] text-turmeric-dark font-semibold">Verified Supabase Auth</span>
        </div>

        <div className="bg-paper p-5 rounded-3xl border border-sand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted">Total Paid Orders</span>
            <div className="w-9 h-9 rounded-2xl bg-peacock-surface text-peacock flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display font-black text-2xl text-bark">{orders.length} Orders</p>
          <span className="text-[11px] text-peacock font-semibold">Verified Checkout Purchases</span>
        </div>

        <div className="bg-paper p-5 rounded-3xl border border-sand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted">Average Order Value</span>
            <div className="w-9 h-9 rounded-2xl bg-sand text-bark flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display font-black text-2xl text-bark">{formatINR(avgOrderValue)}</p>
          <span className="text-[11px] text-ink-muted font-semibold">Per Customer Checkout</span>
        </div>

        <div className="bg-paper p-5 rounded-3xl border border-sand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted">Active Catalog SKUs</span>
            <div className="w-9 h-9 rounded-2xl bg-vermilion-light text-vermilion flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display font-black text-2xl text-bark">{products.length} Products</p>
          <span className="text-[11px] text-vermilion font-semibold">Live in Storefront</span>
        </div>
      </div>

      {/* Real Customer Purchasing Tiers */}
      <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-6">
        <h2 className="font-display font-bold text-xl text-bark flex items-center gap-2">
          <Users className="w-5 h-5 text-turmeric" /> Customer Purchasing Segmentation (Live Tiers)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-sand p-5 rounded-2xl border border-sand-border space-y-3">
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full inline-block bg-turmeric-light text-turmeric-dark">
              VIP High-Value Patrons
            </span>
            <p className="font-display font-black text-3xl text-bark">{vipCount} Patrons</p>
            <p className="text-xs text-ink-muted">Cumulative Spend: <strong>₹5,000+</strong></p>
          </div>

          <div className="bg-sand p-5 rounded-2xl border border-sand-border space-y-3">
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full inline-block bg-peacock-surface text-peacock-dark">
              Frequent Repeat Buyers
            </span>
            <p className="font-display font-black text-3xl text-bark">{repeatCount} Patrons</p>
            <p className="text-xs text-ink-muted">Cumulative Spend: <strong>₹1,500+</strong></p>
          </div>

          <div className="bg-sand p-5 rounded-2xl border border-sand-border space-y-3">
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full inline-block bg-sand text-bark border border-sand-border">
              First-Time Buyers
            </span>
            <p className="font-display font-black text-3xl text-bark">{newCount} Patrons</p>
            <p className="text-xs text-ink-muted">Cumulative Spend: <strong>Under ₹1,500</strong></p>
          </div>
        </div>
      </div>

      {/* Product Demand Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Most Demanded / Bestselling */}
        <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-sand-border">
            <TrendingUp className="w-5 h-5 text-turmeric" />
            <h3 className="font-display font-bold text-base text-bark">Top Demanded Crafts</h3>
          </div>

          {topDemanded.length === 0 ? (
            <p className="text-xs text-ink-muted py-6 text-center">No orders recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {topDemanded.map((p, idx) => (
                <div key={p.id} className="bg-sand p-3.5 rounded-2xl border border-sand-border flex items-center gap-3">
                  <span className="font-display font-bold text-lg text-turmeric min-w-[24px]">#{idx + 1}</span>
                  <img src={getImageUrl(p.images?.[0])} alt={p.name} className="w-12 h-12 object-cover rounded-xl bg-paper border shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-xs text-bark truncate">{p.name}</h4>
                    <span className="text-[11px] text-peacock font-bold block">{formatINR(p.sale_price || p.price)}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-bark bg-paper px-2.5 py-1 rounded-full border">
                    {p.salesCount} sold
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Zero-Purchase Products */}
        <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-sand-border">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            <h3 className="font-display font-bold text-base text-bark">Zero-Purchase Items ({zeroPurchased.length} SKUs)</h3>
          </div>

          {zeroPurchased.length === 0 ? (
            <p className="text-xs text-ink-muted py-6 text-center">✨ All products in catalog have recorded sales!</p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {zeroPurchased.slice(0, 5).map((p) => (
                <div key={p.id} className="bg-sand p-3.5 rounded-2xl border border-sand-border space-y-1">
                  <div className="flex justify-between items-center text-xs font-bold text-bark">
                    <span className="truncate">{p.name}</span>
                    <span className="text-amber-800 font-mono">{formatINR(p.price)}</span>
                  </div>
                  <span className="text-[10px] text-vermilion font-bold block pt-1">Recommended: Create Promotional Section or Coupon</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
