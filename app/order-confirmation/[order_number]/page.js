'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Package, Truck, Clock, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import LacquerStripe from '@/components/storefront/LacquerStripe';

export default function OrderConfirmationPage() {
  const params = useParams();
  const orderNumber = params.order_number || 'CR-1042';

  const steps = [
    { title: 'Order Placed', desc: 'Received & Validated', done: true },
    { title: 'Processing & Carving', desc: 'Artisan Co-op', done: true },
    { title: 'Shipped', desc: 'In Transit', done: false },
    { title: 'Delivered', desc: 'At Your Doorstep', done: false },
  ];

  return (
    <div className="py-12 bg-sand min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Success Card */}
        <div className="bg-paper p-8 sm:p-10 rounded-3xl border border-sand-border shadow-artisanal text-center space-y-4">
          <div className="w-16 h-16 bg-turmeric-light text-turmeric rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Heritage Order Confirmed
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-bark">
            Namaste! Thank You for Your Order
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted max-w-lg mx-auto leading-relaxed">
            Your support directly empowers certified artisan families in Andhra Pradesh and Karnataka. Your order number is:
          </p>

          <div className="inline-block bg-sand px-6 py-2.5 rounded-pill border border-sand-border font-mono font-bold text-xl text-bark tracking-wider">
            {orderNumber}
          </div>
        </div>

        {/* Tracking Stepper */}
        <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-6">
          <h3 className="font-display font-bold text-lg text-bark flex items-center gap-2">
            <Package className="w-5 h-5 text-turmeric" /> Order Status Stepper
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl border text-center space-y-1.5 transition ${
                  step.done
                    ? 'bg-turmeric-surface border-turmeric/40 text-bark'
                    : 'bg-sand border-sand-border text-ink-muted opacity-60'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-paper mx-auto flex items-center justify-center text-xs font-bold text-turmeric border border-sand-border">
                  {idx + 1}
                </div>
                <h4 className="font-display font-bold text-xs">{step.title}</h4>
                <p className="text-[11px] text-ink-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <LacquerStripe />

        {/* Next actions */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/shop"
            className="px-8 py-3.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center gap-2"
          >
            Continue Shopping Heritage Crafts <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/account"
            className="px-8 py-3.5 bg-paper text-bark font-bold text-xs rounded-pill border border-sand-border hover:bg-sand transition"
          >
            View Account Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
