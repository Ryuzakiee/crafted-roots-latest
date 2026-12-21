'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import OrderProgressStepper from '@/components/storefront/OrderProgressStepper';
import { updateOrderStatusAction } from '@/lib/actions/admin';
import { createClient } from '@/lib/supabase/client';
import { formatINR } from '@/lib/utils';
import { ArrowLeft, Save, Truck, Package, CheckCircle2, Clock } from 'lucide-react';

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id;

  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('processing');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadOrder() {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('orders').select('*').eq('id', orderId).maybeSingle();
        if (data) {
          setOrder(data);
          setStatus(data.status || 'processing');
          setTrackingNumber(data.tracking_number || '');
          setTrackingUrl(data.tracking_url || '');
          setNotes(data.notes || '');
        }
      } catch (e) {
        console.warn('Failed to load order', e);
      }
    }
    loadOrder();
  }, [orderId]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const res = await updateOrderStatusAction(orderId, status, trackingNumber, trackingUrl, notes);
    setLoading(false);

    if (res?.error) {
      setMessage(`Error: ${res.error}`);
    } else {
      setMessage('Order status & tracking updated successfully!');
      if (order) setOrder({ ...order, status, tracking_number: trackingNumber, tracking_url: trackingUrl, notes });
    }
  };

  const sampleOrder = order || {
    id: orderId,
    order_number: 'CR-1042',
    status: status,
    total_amount: 1499,
    subtotal: 1400,
    shipping_fee: 99,
    payment_status: 'paid',
    shipping_address: {
      full_name: 'Craft Patron',
      email: 'patron@example.com',
      phone: '+91 98765 43210',
      street: '12-4 Heritage Avenue',
      city: 'Vijayawada',
      state: 'Andhra Pradesh',
      postal_code: '520001'
    },
    items: [
      { name: 'Dancing Bullock Cart (Ambari)', quantity: 1, unit_price: 1400, variant_label: 'Classic (8 inch)' }
    ]
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-body">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-2 text-xs font-bold text-bark hover:text-turmeric"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Orders List
        </Link>
        <span className="text-xs font-bold font-mono text-turmeric-dark">
          Order #{sampleOrder.order_number}
        </span>
      </div>

      {/* 5-Step Visual Stepper */}
      <OrderProgressStepper
        status={status}
        trackingNumber={trackingNumber}
        trackingUrl={trackingUrl}
        orderDate={sampleOrder.created_at}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Order Details Left */}
        <div className="lg:col-span-7 bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal space-y-6">
          <div className="pb-3 border-b border-sand-border flex justify-between items-center">
            <h2 className="font-display font-bold text-lg text-bark">Customer & Items</h2>
            <span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full uppercase">
              {sampleOrder.payment_status || 'Paid'}
            </span>
          </div>

          {/* Customer info */}
          <div className="bg-sand p-4 rounded-2xl border border-sand-border space-y-1 text-xs">
            <span className="font-bold text-bark block">{sampleOrder.shipping_address?.full_name || sampleOrder.customer_name || 'Patron'}</span>
            <p className="text-ink-muted">{sampleOrder.shipping_address?.email || sampleOrder.email} • {sampleOrder.shipping_address?.phone || sampleOrder.phone}</p>
            <p className="text-ink-muted pt-1 border-t border-sand-border/60">
              {sampleOrder.shipping_address?.street}, {sampleOrder.shipping_address?.city}, {sampleOrder.shipping_address?.state} - {sampleOrder.shipping_address?.postal_code}
            </p>
          </div>

          {/* Line items */}
          <div className="space-y-2">
            <h3 className="font-display font-bold text-sm text-bark">Ordered Items</h3>
            {sampleOrder.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs bg-sand p-3 rounded-xl border border-sand-border">
                <div>
                  <span className="font-bold text-bark block">{item.name} (x{item.quantity})</span>
                  {item.variant_label && <span className="text-[10px] text-turmeric-dark">Option: {item.variant_label}</span>}
                </div>
                <span className="font-bold text-bark">{formatINR((item.unit_price || item.price) * item.quantity)}</span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="pt-3 border-t border-sand-border text-xs text-ink-muted space-y-1">
            <div className="flex justify-between font-bold text-bark text-base pt-2">
              <span>Total Charged</span>
              <span className="text-turmeric-dark font-display text-lg">{formatINR(sampleOrder.total_amount)}</span>
            </div>
          </div>
        </div>

        {/* Fulfillment Control Right */}
        <div className="lg:col-span-5 bg-paper p-6 rounded-3xl border-2 border-turmeric shadow-2xl space-y-6">
          <h2 className="font-display font-bold text-lg text-bark pb-3 border-b border-sand-border flex items-center gap-2">
            <Truck className="w-5 h-5 text-turmeric" /> Update Order Status & Stepper
          </h2>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Status Stepper Stage</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
              >
                <option value="placed">1. Order Placed</option>
                <option value="processing">2. Payment Confirmed / Processing</option>
                <option value="crafting">3. Crafting & Packing</option>
                <option value="shipped">4. Shipped & Out for Delivery</option>
                <option value="delivered">5. Delivered & Reviewed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-bark mb-1">Courier Tracking Code</label>
              <input
                type="text"
                placeholder="e.g. AWB-987654321"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-bark mb-1">Courier Tracking URL</label>
              <input
                type="url"
                placeholder="https://delhivery.com/track/AWB-987654321"
                value={trackingUrl}
                onChange={(e) => setTrackingUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-bark mb-1">Internal Fulfillment Notes</label>
              <textarea
                rows="2"
                placeholder="Handed over to Delhivery courier team..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric"
              />
            </div>

            {message && (
              <p className="text-xs text-peacock font-bold bg-peacock-surface p-3 rounded-xl border border-peacock-light">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {loading ? 'Updating Status...' : 'Save & Update Stepper'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
