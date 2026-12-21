'use client';

import { useState, useEffect } from 'react';
import { Gift, X, Copy, Check, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getImageUrl } from '@/lib/utils';

export default function OfferPopupModal() {
  const [popup, setPopup] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if(process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1')return;
    if(location.pathname!=="/")return;
    // Check if dismissed within 24h
    const dismissedTime = localStorage.getItem('crafted_roots_popup_dismissed');
    if (dismissedTime) {
      const hoursPassed = (Date.now() - parseInt(dismissedTime, 10)) / (1000 * 60 * 60);
      if (hoursPassed < 24) {
        return; // Don't show again yet
      }
    }

    let timer,disposed=false;
    async function loadActivePopup(){
      const {data}=await createClient().from('popups').select('*').eq('is_active',true).limit(1).maybeSingle();
      if(disposed||!data)return;
      setPopup(data);
      function schedule(){
        if(disposed)return;
        if(document.querySelector('dialog[open]')){timer=setTimeout(schedule,400);return}
        timer=setTimeout(()=>setIsOpen(true),(data.delay_seconds??5)*1000);
      }
      schedule();
    }
    loadActivePopup().catch(()=>{});
    return ()=>{disposed=true;clearTimeout(timer)};
  }, []);

  const handleDismiss = () => {
    setIsOpen(false);
    localStorage.setItem('crafted_roots_popup_dismissed', Date.now().toString());
  };

  const handleCopyCode = () => {
    if (popup?.coupon_code) {
      navigator.clipboard.writeText(popup.coupon_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (!isOpen || !popup) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in font-body">
      <div className="bg-paper rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-2 border-turmeric relative">
        <button
          onClick={handleDismiss}
          className="absolute top-3 right-3 z-10 w-8 h-8 bg-paper/80 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-sand transition shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        {popup.image_url && (
          <div className="relative h-44 w-full bg-sand overflow-hidden">
            <img
              src={getImageUrl(popup.image_url)}
              alt={popup.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-paper via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 flex items-center gap-1.5 bg-turmeric text-bark-deep text-xs font-bold px-3 py-1 rounded-pill shadow-md">
              <Sparkles className="w-3.5 h-3.5" />
              Special Heritage Offer
            </div>
          </div>
        )}

        <div className="p-6 text-center space-y-4">
          <h3 className="font-display font-bold text-2xl text-bark">
            {popup.title}
          </h3>
          <p className="text-sm text-ink-muted font-body">
            {popup.description}
          </p>

          {popup.coupon_code && (
            <div className="bg-turmeric-surface p-4 rounded-2xl border-2 border-dashed border-turmeric/40 flex flex-col items-center gap-2">
              <span className="text-xs text-turmeric-dark font-semibold uppercase tracking-wider">
                Your Coupon Code
              </span>
              <div className="flex items-center justify-center gap-3">
                <span className="font-mono font-bold text-xl text-bark tracking-wider">
                  {popup.coupon_code}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="p-2 bg-turmeric text-white rounded-xl hover:bg-turmeric-dark transition shadow-xs flex items-center gap-1 text-xs font-semibold"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleDismiss}
            className="w-full py-3 bg-bark text-white font-bold text-sm rounded-pill hover:bg-bark-light transition shadow-md"
          >
            Start Shopping Heritage Crafts
          </button>
        </div>
      </div>
    </div>
  );
}
