'use client';

import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton({ number = "919876543210" }) {
  const url = `https://wa.me/${number}?text=${encodeURIComponent(
    "Namaste Crafted Roots team! I have an inquiry regarding your authentic Indian heritage handicrafts."
  )}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 bg-emerald-600 hover:bg-emerald-700 text-white p-3.5 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 flex items-center gap-2 group"
      title="Chat with our Artisan Helpline on WhatsApp"
    >
      <MessageCircle className="w-6 h-6 fill-white" />
      <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 whitespace-nowrap text-xs font-semibold pr-1">
        Artisan Helpline
      </span>
    </a>
  );
}
