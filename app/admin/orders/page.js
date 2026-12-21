'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { updateOrderStatusAction } from '@/lib/actions/admin';
import { formatINR } from '@/lib/utils';
import { Package, Eye, Search, Filter, Truck, CheckCircle2, Clock } from 'lucide-react';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadOrders() {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (data) setOrders(data);
      } catch (e) {
        console.warn('Failed to load orders', e);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    const res = await updateOrderStatusAction(orderId, newStatus);
    if (!res?.error) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchStatus = filterStatus === 'all' || o.status === filterStatus;
    const matchQuery =
      !searchQuery ||
      o.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.shipping_address?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.shipping_address?.email?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchQuery;
  });

  return (
    <div className="space-y-6 font-body">
      <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Fulfillment Management
          </span>
          <h1 className="font-display font-black text-2xl text-bark">Customer Orders</h1>
          <p className="text-xs text-ink-muted mt-1">
            Manage live orders, update 5-step stepper fulfillment stages, and attach tracking numbers.
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-paper p-4 rounded-2xl border border-sand-border flex flex-col sm:flex-row gap-3 justify-between items-center">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search by order # or customer name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
          />
          <Search className="w-4 h-4 text-ink-light absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          <span className="text-xs font-bold text-ink-muted flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Status:
          </span>
          {['all', 'placed', 'processing', 'crafting', 'shipped', 'delivered', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase transition shrink-0 ${
                filterStatus === st
                  ? 'bg-turmeric text-white shadow-xs'
                  : 'bg-sand text-bark hover:bg-sand-dark'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-paper rounded-3xl border border-sand-border shadow-artisanal overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-ink-muted">Loading live orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Package className="w-12 h-12 text-turmeric mx-auto opacity-60" />
            <h3 className="font-display font-bold text-lg text-bark">No Customer Orders Found</h3>
            <p className="text-xs text-ink-muted">New orders placed by patrons will show up here automatically.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sand border-b border-sand-border text-bark font-display font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="p-4">Order #</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status Stepper</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-sand/40 transition">
                    <td className="p-4 font-mono font-bold text-bark">#{o.order_number}</td>
                    <td className="p-4 text-ink-muted">
                      {new Date(o.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="p-4">
                      <span className="font-bold text-bark block">
                        {o.shipping_address?.full_name || o.customer_name || 'Customer'}
                      </span>
                      <span className="text-[10px] text-ink-muted">{o.shipping_address?.email || o.email}</span>
                    </td>
                    <td className="p-4 font-bold text-bark">{formatINR(o.total_amount)}</td>
                    <td className="p-4">
                      <select
                        value={o.status || 'placed'}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        className="px-2.5 py-1 text-xs font-bold bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric uppercase"
                      >
                        <option value="placed">1. Placed</option>
                        <option value="processing">2. Processing</option>
                        <option value="crafting">3. Crafting</option>
                        <option value="shipped">4. Shipped</option>
                        <option value="delivered">5. Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-turmeric text-white font-bold text-[11px] rounded-pill hover:bg-turmeric-dark transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> Manage Order
                      </Link>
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
