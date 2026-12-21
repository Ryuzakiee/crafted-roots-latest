'use client';

import { CheckCircle2, Clock, Package, Truck, Award, ShoppingBag, CreditCard, Star } from 'lucide-react';
import Link from 'next/link';

export default function OrderProgressStepper({ status = 'processing', trackingNumber, trackingUrl, orderDate }) {
  // Normalize status step index
  const statusMap = {
    pending: 1,
    placed: 1,
    processing: 2,
    confirmed: 2,
    packing: 3,
    crafting: 3,
    shipped: 4,
    out_for_delivery: 4,
    delivered: 5,
    completed: 5
  };

  const currentStep = statusMap[status.toLowerCase()] || 2;

  const steps = [
    {
      step: 1,
      title: 'Order Placed',
      desc: orderDate ? new Date(orderDate).toLocaleDateString('en-IN') : 'Order Received',
      icon: ShoppingBag,
    },
    {
      step: 2,
      title: 'Payment Confirmed',
      desc: 'Verified & Authorized',
      icon: CreditCard,
    },
    {
      step: 3,
      title: 'Crafting & Packing',
      desc: 'Artisan Quality Control',
      icon: Package,
    },
    {
      step: 4,
      title: 'Shipped & Tracking',
      desc: trackingNumber ? `Track: ${trackingNumber}` : 'Handed to Courier Partner',
      icon: Truck,
    },
    {
      step: 5,
      title: 'Delivered & Reviewed',
      desc: currentStep === 5 ? 'Delivered Safely' : 'Final Artisan Delivery',
      icon: Award,
    },
  ];

  return (
    <div className="bg-sand p-6 rounded-3xl border border-sand-border space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="font-display font-bold text-sm text-bark flex items-center gap-2">
          <Clock className="w-4 h-4 text-turmeric" /> Live Order Progress Stepper
        </h4>
        <span className="text-[11px] font-extrabold uppercase px-3 py-1 rounded-pill bg-turmeric text-white shadow-xs">
          Status: {status.replace('_', ' ')}
        </span>
      </div>

      {/* Visual Stepper Bar */}
      <div className="relative flex items-center justify-between max-w-2xl mx-auto px-2">
        {/* Progress Line */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-sand-border z-0">
          <div
            className="h-full bg-gradient-to-r from-turmeric via-peacock to-vermilion transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />
        </div>

        {steps.map((s) => {
          const Icon = s.icon;
          const isCompleted = s.step < currentStep;
          const isCurrent = s.step === currentStep;

          return (
            <div key={s.step} className="relative z-10 flex flex-col items-center group">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 shadow-sm ${
                  isCompleted
                    ? 'bg-peacock text-white ring-4 ring-peacock/20 scale-105'
                    : isCurrent
                    ? 'bg-turmeric text-white ring-4 ring-turmeric/30 scale-110 animate-pulse'
                    : 'bg-paper text-ink-muted border-2 border-sand-border'
                }`}
              >
                {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
              </div>

              <div className="text-center mt-2 space-y-0.5">
                <p className={`text-[11px] font-bold ${isCurrent ? 'text-turmeric-dark font-extrabold' : 'text-bark'}`}>
                  {s.title}
                </p>
                <p className="text-[9px] text-ink-muted max-w-[90px] mx-auto line-clamp-1">{s.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Courier & Review Details */}
      {(trackingNumber || trackingUrl) && (
        <div className="pt-3 border-t border-sand-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-peacock" />
            <span>Courier Tracking Code: <strong className="font-mono">{trackingNumber || 'AWB-89234'}</strong></span>
          </div>

          {trackingUrl && (
            <a
              href={trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-1.5 bg-peacock text-white font-bold text-xs rounded-pill hover:bg-peacock-dark transition shadow-xs"
            >
              Track on Courier Website ↗
            </a>
          )}
        </div>
      )}

      {currentStep === 5 && (
        <div className="pt-3 border-t border-sand-border flex items-center justify-between bg-paper p-3 rounded-2xl">
          <div className="flex items-center gap-2 text-xs font-bold text-bark">
            <Star className="w-4 h-4 fill-turmeric text-turmeric" />
            <span>How was your heirloom craft? Share an artisan review!</span>
          </div>
          <Link
            href="/shop"
            className="px-4 py-1.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark"
          >
            Write Product Review
          </Link>
        </div>
      )}
    </div>
  );
}
