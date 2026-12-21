'use client';

import { useState, useEffect, useRef } from 'react';
import { Phone, MessageSquare, X, Send, Bot, PhoneCall, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { INITIAL_PRODUCTS } from '@/lib/seed-data';

export default function ArtisanHelplineWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'call'
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Namaste! 🙏 Ask me anything about our Kondapalli toys, Etikoppaka lacquerware, Mysore incense, prices, or custom gifting!',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if(process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1')return;
    async function loadCatalog() {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('products').select('*');
        if (data && data.length > 0) setProducts(data);
      } catch (e) {
        console.warn('Failed to load products for chatbot knowledge', e);
      }
    }
    loadCatalog();
  }, []);

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, activeTab]);

  const generateBotReply = (query) => {
    const q = query.toLowerCase();

    const matchedProduct = products.find(
      (p) => q.includes(p.name.toLowerCase()) || p.name.toLowerCase().split(' ').some(w => w.length > 3 && q.includes(w))
    );

    if (matchedProduct) {
      return `🎨 **${matchedProduct.name}**\n• **Price**: ₹${matchedProduct.price} ${matchedProduct.original_price ? `(Original: ₹${matchedProduct.original_price})` : ''}\n• **Craft Origin**: ${matchedProduct.artisan_region || 'Andhra Pradesh Artisan Co-op'}\n• **Details**: ${matchedProduct.description}\n• **Stock Status**: In Stock & GI Tagged!`;
    }

    if (q.includes('price') || q.includes('cost') || q.includes('discount') || q.includes('rate')) {
      return '🏷️ Our authentic GI-certified handicrafts range from ₹199 (Mysore Sandalwood Agarbatti) to ₹1,499+ for intricate Kondapalli & Etikoppaka wooden masterpieces. Orders over ₹1,499 get **FREE Shipping across India**!';
    }

    if (q.includes('kondapalli')) {
      return '🌾 **Kondapalli Toys (Kondapalli Bommalu)** are hand-carved from soft Tella Poniki wood by master artisans in Krishna District, Andhra Pradesh. We feature Dancing Bullock Carts, Ambari Elephants, Dasavatharam sets, and Gramam village scenes painted with natural vegetable dyes.';
    }

    if (q.includes('etikoppaka')) {
      return '🎨 **Etikoppaka Lacquerware** is crafted using traditional turned-wood techniques and coated with natural resin lacquer mixed with non-toxic botanical colors (seeds, turmeric, indigo). Safe for children and eco-friendly!';
    }

    if (q.includes('mysore') || q.includes('agarbatti') || q.includes('incense')) {
      return '🪵 **Mysore Sandalwood & Floral Agarbatti** is hand-rolled in Karnataka using pure natural oils, sandalwood dust, and aromatic herbs. Chemical-free and soothing for daily puja or meditation.';
    }

    if (q.includes('ship') || q.includes('deliver') || q.includes('track')) {
      return '🚚 We dispatch orders within 24 hours via premium express couriers (Delhivery / Blue Dart). Safe multi-layer bubble cushioning guarantees zero breakage. Track your shipment anytime in your Profile or Guest Lookup!';
    }

    if (q.includes('custom') || q.includes('bulk') || q.includes('wedding') || q.includes('corporate')) {
      return '🎁 Yes! We craft personalized return gifts for weddings, housewarmings, and corporate events directly with our artisan cooperative. Switch to the **Call Helpline** tab to speak directly with our Artisan Coordinator!';
    }

    return `🙏 Thank you for asking! We have ${products.length} GI-tagged handcrafted creations in stock. You can browse Kondapalli toys, Etikoppaka lacquerware, and Mysore incense, or call our Artisan Coordinator directly via the Call Helpline tab!`;
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = {
      sender: 'user',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentInput = inputText;
    setInputText('');

    setTimeout(() => {
      const reply = generateBotReply(currentInput);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 600);
  };

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 font-body">
      {/* Sleek Minimalist Green Circular Chat Icon Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="relative w-12 h-12 rounded-full bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 border-2 border-paper min-w-[48px] min-h-[48px]"
          title="Artisan Support & AI Chat"
          aria-label="Artisan Support"
        >
          <MessageSquare className="w-5 h-5 fill-white/20" />
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-paper animate-pulse" />
        </button>
      )}

      {/* Expanded Widget Window */}
      {isOpen && (
        <div className="w-[calc(100vw-2rem)] sm:w-96 max-h-[80vh] bg-paper rounded-3xl border-2 border-emerald-600 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-700 via-emerald-800 to-teal-900 p-3.5 sm:p-4 text-paper flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shadow-xs">
                <Bot className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xs sm:text-sm text-paper flex items-center gap-1.5">
                  Artisan Support <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </h3>
                <span className="text-[9px] sm:text-[10px] text-emerald-200 block font-medium">
                  Live AI Store Knowledge & Support
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-paper/80 hover:text-paper hover:bg-white/10 rounded-full transition min-w-[36px] min-h-[36px] flex items-center justify-center"
              aria-label="Close chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 2 Tabs: AI Chat & Direct Call */}
          <div className="flex border-b border-sand-border bg-sand text-xs font-bold shrink-0">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-2.5 transition flex items-center justify-center gap-1.5 min-h-[40px] ${
                activeTab === 'chat'
                  ? 'bg-paper text-emerald-700 border-b-2 border-emerald-600'
                  : 'text-ink-muted hover:text-bark'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" /> AI Chat
            </button>
            <button
              onClick={() => setActiveTab('call')}
              className={`flex-1 py-2.5 transition flex items-center justify-center gap-1.5 min-h-[40px] ${
                activeTab === 'call'
                  ? 'bg-paper text-emerald-700 border-b-2 border-emerald-600'
                  : 'text-ink-muted hover:text-bark'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" /> Call Helpline
            </button>
          </div>

          {/* TAB 1: AI CHATBOT */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-72 sm:h-80">
              <div className="flex-1 p-3 overflow-y-auto space-y-2.5 text-xs bg-sand/40 touch-scroll">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] p-2.5 sm:p-3 rounded-2xl whitespace-pre-wrap leading-relaxed shadow-xs text-xs ${
                        m.sender === 'user'
                          ? 'bg-emerald-600 text-white rounded-br-none'
                          : 'bg-paper text-bark border border-sand-border rounded-bl-none'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="text-[8px] sm:text-[9px] text-ink-muted mt-0.5 px-1">{m.time}</span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSend} className="p-2 sm:p-2.5 bg-paper border-t border-sand-border flex gap-2 shrink-0">
                <input
                  type="text"
                  placeholder="Ask about crafts, prices, shipping..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-sand border border-sand-border rounded-full focus:outline-none focus:border-emerald-600 font-semibold min-h-[40px]"
                />
                <button
                  type="submit"
                  className="p-2 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition shadow-sm min-w-[40px] min-h-[40px] flex items-center justify-center"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: DIRECT CALL HELPLINE */}
          {activeTab === 'call' && (
            <div className="p-5 text-center space-y-3.5 h-72 sm:h-80 flex flex-col justify-center items-center bg-sand/30">
              <div className="w-11 h-11 sm:w-12 sm:h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-xs">
                <Phone className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>

              <div>
                <h4 className="font-display font-bold text-sm sm:text-base text-bark">Artisan Co-op Helpline</h4>
                <p className="text-[11px] sm:text-xs text-ink-muted mt-1 max-w-xs leading-relaxed">
                  Connect with our Andhra Pradesh & Karnataka handicraft coordinators for custom bulk orders or questions.
                </p>
              </div>

              <div className="space-y-2 w-full max-w-xs pt-1">
                <a
                  href="tel:+919876543210"
                  className="w-full py-2.5 sm:py-3 bg-emerald-600 text-white font-bold text-xs rounded-pill hover:bg-emerald-700 transition shadow-md flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <Phone className="w-4 h-4" /> Call +91 98765 43210
                </a>

                <a
                  href="https://wa.me/919876543210?text=Namaste!%20I%20have%20a%20question%20about%20Crafted%20Roots%20handicrafts."
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 sm:py-3 bg-paper text-bark font-bold text-xs rounded-pill hover:bg-sand border border-sand-border transition flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-600" /> WhatsApp Chat
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
