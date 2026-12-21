'use client';

import { useState } from 'react';
import { lookupOrderAction } from '@/lib/actions/checkout';
import OrderProgressStepper from '@/components/storefront/OrderProgressStepper';
import { Package, Search, Truck, CheckCircle2, Clock } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import Link from 'next/link';

export default function OrderLookupPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [foundOrder, setFoundOrder] = useState(null);

  const handleLookup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setFoundOrder(null);

    const res = await lookupOrderAction(orderNumber, email);
    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setFoundOrder(res.order);
    }
  };

  return (
    <div className="py-12 bg-sand min-h-screen font-body">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-paper p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-4 text-center">
          <div className="w-12 h-12 bg-turmeric text-bark-deep rounded-2xl flex items-center justify-center mx-auto shadow-sm">
            <Package className="w-6 h-6" />
          </div>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-bark">
            Guest Order Lookup & Tracking
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto">
            Track your handcrafted heritage order status without creating an account. Enter your order number (e.g. CR-1042) and email.
          </p>

          <form onSubmit={handleLookup} className="max-w-md mx-auto space-y-4 pt-2 text-left">
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Order Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. CR-1042"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-mono uppercase font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Customer Email *</label>
              <input
                type="email"
                required
                placeholder="ananya@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-vermilion bg-vermilion-light p-3 rounded-xl font-semibold">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              {loading ? 'Searching Order...' : 'Track Order Status'}
            </button>
          </form>
        </div>

        {/* Found Order Details with 5-Step Timeline Tracker */}
        {foundOrder && (
          <div className="bg-paper p-6 sm:p-8 rounded-3xl border-2 border-turmeric shadow-2xl space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-sand-border">
              <div>
                <span className="text-xs font-bold text-turmeric-dark block">Order Found</span>
                <h3 className="font-display font-bold text-xl text-bark">
                  Order #{foundOrder.order_number}
                </h3>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-turmeric-surface text-turmeric-dark font-bold text-xs rounded-pill border border-turmeric-light">
                <Clock className="w-3.5 h-3.5" />
                Status: {foundOrder.status.toUpperCase()}
              </div>
            </div>

            {/* 5-Step Order Progress Timeline Stepper */}
            <OrderProgressStepper
              status={foundOrder.status}
              trackingNumber={foundOrder.tracking_number}
              trackingUrl={foundOrder.tracking_url}
              orderDate={foundOrder.created_at}
            />

            {/* Line items */}
            <div className="space-y-2 pt-2">
              <h4 className="font-display font-bold text-sm text-bark">Ordered Crafts:</h4>
              <div className="space-y-2">
                {foundOrder.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs bg-sand p-3 rounded-xl border border-sand-border">
                    <span className="font-bold text-bark">{item.name} (x{item.quantity})</span>
                    <span className="font-bold text-bark">{formatINR((item.unit_price || item.price) * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center text-sm font-bold text-bark pt-4 border-t border-sand-border">
              <span>Total Amount Paid:</span>
              <span className="text-turmeric-dark font-display text-lg">{formatINR(foundOrder.total_amount)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
