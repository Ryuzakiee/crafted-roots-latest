import {createClient} from "@/lib/supabase/client";
export const dynamic="force-dynamic";
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { INITIAL_SETTINGS } from '@/lib/seed-data';

export default async function ContactPage() {
  const data=process.env.NEXT_PUBLIC_CRAFT_PREVIEW==="1"?null:(await createClient().from("site_settings").select("address,contact_phone,contact_email,whatsapp_number").eq("id",1).maybeSingle()).data;
  const settings = data || INITIAL_SETTINGS;

  return (
    <div className="py-12 bg-sand min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-paper p-8 rounded-3xl border border-sand-border shadow-artisanal text-center space-y-3">
          <h1 className="font-display font-black text-3xl text-bark">Contact Artisan Collective</h1>
          <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto">
            Have questions about custom orders, bulk heritage gifting, or GI certifications? Reach out to our village cooperative team.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-paper p-6 rounded-3xl border border-sand-border space-y-4 shadow-xs">
            <h3 className="font-display font-bold text-lg text-bark">Artisan Co-op Details</h3>

            <div className="space-y-3 text-xs text-ink-muted">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-turmeric shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-bark block">Cooperative Office Address:</span>
                  <span>{settings.address}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-peacock shrink-0" />
                <div>
                  <span className="font-bold text-bark block">Helpline Phone:</span>
                  <span>{settings.contact_phone}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-vermilion shrink-0" />
                <div>
                  <span className="font-bold text-bark block">Email Address:</span>
                  <span>{settings.contact_email}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-turmeric-surface p-6 rounded-3xl border-2 border-turmeric-light space-y-4">
            <h3 className="font-display font-bold text-lg text-bark flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-600" /> WhatsApp Support
            </h3>
            <p className="text-xs text-bark-light leading-relaxed">
              Chat directly with our artisan coordinator on WhatsApp for instant assistance with orders, custom sizes, or festival bulk orders.
            </p>

            <a
              href={`https://wa.me/${settings.whatsapp_number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white font-bold text-xs rounded-pill hover:bg-emerald-700 transition shadow-md"
            >
              <MessageCircle className="w-4 h-4 fill-white" /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
