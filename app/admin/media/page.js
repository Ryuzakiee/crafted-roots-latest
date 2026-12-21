'use client';

import { useState } from 'react';
import { ImageIcon, Copy, Check, Upload, Trash2 } from 'lucide-react';

export default function AdminMediaPage() {
  const [copiedUrl, setCopiedUrl] = useState(null);

  const sampleMedia = [
    {
      id: 'm-1',
      file_name: 'kondapalli_bullock_cart.jpg',
      file_url: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm-2',
      file_name: 'etikoppaka_lacquer_tops.jpg',
      file_url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm-3',
      file_name: 'mysore_sandalwood_incense.jpg',
      file_url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Storage Library
          </span>
          <h1 className="font-display font-black text-2xl text-bark">Media & Image Assets</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {sampleMedia.map((m) => (
          <div key={m.id} className="bg-paper p-3 rounded-2xl border border-sand-border shadow-xs space-y-2 group">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-sand border border-sand-border">
              <img src={m.file_url} alt={m.file_name} className="w-full h-full object-cover" />
            </div>
            <p className="text-[11px] font-semibold text-bark truncate">{m.file_name}</p>
            <button
              onClick={() => handleCopy(m.file_url)}
              className="w-full py-1.5 bg-sand hover:bg-turmeric hover:text-white text-bark font-bold text-xs rounded-xl transition flex items-center justify-center gap-1 border border-sand-border"
            >
              {copiedUrl === m.file_url ? (
                <>
                  <Check className="w-3.5 h-3.5" /> URL Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Image URL
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
