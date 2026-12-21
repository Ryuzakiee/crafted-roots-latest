'use client';

import { useState, useEffect } from 'react';
import ImageCropUpload from '@/components/admin/ImageCropUpload';
import { updateSiteSettingsAction } from '@/lib/actions/settings';
import { testShiprocketConnectionAction } from '@/lib/shiprocket';
import { testRazorpayConnectionAction } from '@/lib/razorpay';
import { INITIAL_SETTINGS } from '@/lib/seed-data';
import { Settings, Save, Check, Truck, Zap, AlertCircle, RefreshCw, CreditCard, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [logoUrl, setLogoUrl] = useState(settings.logo_url || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  // Shiprocket State
  const [shiprocketEmail, setShiprocketEmail] = useState('');
  const [shiprocketPassword, setShiprocketPassword] = useState('46zUSelJ3TMKXp#09dUWyk&o#Dd#auqY');
  const [shiprocketPickup, setShiprocketPickup] = useState('home');
  const [testingShiprocket, setTestingShiprocket] = useState(false);
  const [shiprocketResult, setShiprocketResult] = useState(null);

  // Razorpay State
  const [razorpayKeyId, setRazorpayKeyId] = useState('');
  const [razorpayKeySecret, setRazorpayKeySecret] = useState('t8mS3vS5ttseRhBuBim5YO5J');
  const [testingRazorpay, setTestingRazorpay] = useState(false);
  const [razorpayResult, setRazorpayResult] = useState(null);

  useEffect(() => {
    // Load local storage cached keys first
    try {
      const savedRzpKey = localStorage.getItem('crafted_roots_rzp_key_id');
      const savedRzpSecret = localStorage.getItem('crafted_roots_rzp_key_secret');
      const savedSrEmail = localStorage.getItem('crafted_roots_sr_email');
      const savedSrPass = localStorage.getItem('crafted_roots_sr_password');
      const savedSrPickup = localStorage.getItem('crafted_roots_sr_pickup');

      if (savedRzpKey) setRazorpayKeyId(savedRzpKey);
      if (savedRzpSecret) setRazorpayKeySecret(savedRzpSecret);
      if (savedSrEmail) setShiprocketEmail(savedSrEmail);
      if (savedSrPass) setShiprocketPassword(savedSrPass);
      if (savedSrPickup) setShiprocketPickup(savedSrPickup);
    } catch (e) {}

    async function loadData() {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
        if (data) {
          setSettings((prev) => ({ ...prev, ...data }));
          if (data.logo_url) setLogoUrl(data.logo_url);
          if (data.shiprocket_email) setShiprocketEmail(data.shiprocket_email);
          if (data.shiprocket_password) setShiprocketPassword(data.shiprocket_password);
          if (data.shiprocket_pickup_location) setShiprocketPickup(data.shiprocket_pickup_location);
          if (data.razorpay_key_id) setRazorpayKeyId(data.razorpay_key_id);
          if (data.razorpay_key_secret) setRazorpayKeySecret(data.razorpay_key_secret);
        }
      } catch (e) {
        console.warn('Failed to load settings from DB', e);
      }
    }
    loadData();
  }, []);

  const handleTestShiprocket = async () => {
    setTestingShiprocket(true);
    setShiprocketResult(null);
    try {
      const res = await testShiprocketConnectionAction(shiprocketEmail, shiprocketPassword, shiprocketPickup);
      setShiprocketResult(res);
    } catch (err) {
      setShiprocketResult({ error: err.message || 'Connection test failed' });
    } finally {
      setTestingShiprocket(false);
    }
  };

  const handleTestRazorpay = async () => {
    setTestingRazorpay(true);
    setRazorpayResult(null);
    try {
      const res = await testRazorpayConnectionAction(razorpayKeyId, razorpayKeySecret);
      setRazorpayResult(res);
    } catch (err) {
      setRazorpayResult({ error: err.message || 'Connection test failed' });
    } finally {
      setTestingRazorpay(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setIsError(false);

    // Persist to local storage
    try {
      localStorage.setItem('crafted_roots_rzp_key_id', razorpayKeyId);
      localStorage.setItem('crafted_roots_rzp_key_secret', razorpayKeySecret);
      localStorage.setItem('crafted_roots_sr_email', shiprocketEmail);
      localStorage.setItem('crafted_roots_sr_password', shiprocketPassword);
      localStorage.setItem('crafted_roots_sr_pickup', shiprocketPickup);
    } catch (e) {}

    const formData = new FormData(e.target);
    formData.append('logo_url', logoUrl);
    formData.append('shiprocket_email', shiprocketEmail);
    formData.append('shiprocket_password', shiprocketPassword);
    formData.append('shiprocket_pickup_location', shiprocketPickup);
    formData.append('shiprocket_auto_push', 'true');
    formData.append('razorpay_key_id', razorpayKeyId);
    formData.append('razorpay_key_secret', razorpayKeySecret);

    const res = await updateSiteSettingsAction(formData);
    setLoading(false);

    if (res?.error) {
      setIsError(true);
      setMessage(`Error: ${res.error}`);
    } else {
      setIsError(false);
      setMessage('Site Settings, Razorpay, and Shiprocket integration saved successfully!');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-body">
      <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal">
        <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
          Store Administration
        </span>
        <h1 className="font-display font-black text-2xl text-bark">
          Site Settings, Payment & Logistics
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-8">
        {/* Store Brand */}
        <div className="space-y-4">
          <h3 className="font-display font-bold text-lg text-bark pb-2 border-b border-sand-border">
            Branding & Logo
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Store Name</label>
              <input
                type="text"
                name="store_name"
                defaultValue={settings.store_name}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Tagline</label>
              <input
                type="text"
                name="tagline"
                defaultValue={settings.tagline}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
              />
            </div>
          </div>

          {/* 1:1 Logo Cropper */}
          <ImageCropUpload
            label="Store Logo (1:1 Square Cropper)"
            value={logoUrl}
            onChange={(url) => setLogoUrl(url)}
            aspect={1}
            targetWidth={400}
            targetHeight={400}
            recommendedText="Recommended: 400 × 400 px (1:1 Square Aspect Ratio)"
          />
        </div>

        {/* Razorpay Secure Payment Gateway Section */}
        <div className="space-y-4 pt-4 border-t border-sand-border">
          <div className="flex items-center justify-between pb-2 border-b border-sand-border">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-bark">
                  Razorpay Payment Gateway (UPI, Cards, NetBanking)
                </h3>
                <p className="text-xs text-ink-muted">
                  Accept secure customer payments via UPI, Credit/Debit Cards, NetBanking, and Wallets.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
              <ShieldCheck className="w-3 h-3 text-emerald-600" /> HMAC-SHA256 Protected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-bark mb-1">
                Razorpay Key ID * <span className="text-[10px] text-ink-light font-normal">(e.g. rzp_live_... or rzp_test_...)</span>
              </label>
              <input
                type="text"
                placeholder="rzp_test_your_key_id"
                value={razorpayKeyId}
                onChange={(e) => setRazorpayKeyId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-mono font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-bark mb-1">
                Razorpay Key Secret * <span className="text-[10px] text-ink-light font-normal">(Keep confidential)</span>
              </label>
              <input
                type="password"
                placeholder="••••••••••••••••••••••••"
                value={razorpayKeySecret}
                onChange={(e) => setRazorpayKeySecret(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-mono font-medium"
              />
            </div>
          </div>

          {/* Test Razorpay Connection */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleTestRazorpay}
              disabled={testingRazorpay || !razorpayKeyId || !razorpayKeySecret}
              className="px-4 py-2 bg-sand-dark text-bark hover:bg-turmeric hover:text-white transition rounded-xl text-xs font-bold border border-sand-border flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testingRazorpay ? 'animate-spin' : ''}`} />
              {testingRazorpay ? 'Validating API Keys...' : 'Test Razorpay Connection'}
            </button>
            {razorpayResult && (
              <span className={`text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1.5 ${
                razorpayResult.success ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {razorpayResult.success ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                {razorpayResult.success ? razorpayResult.message : (razorpayResult.error || 'Connection Failed')}
              </span>
            )}
          </div>
        </div>

        {/* Shiprocket Automated Fulfillment Section */}
        <div className="space-y-4 pt-4 border-t border-sand-border">
          <div className="flex items-center justify-between pb-2 border-b border-sand-border">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-bark">
                  Shiprocket Logistics Auto-Fulfillment
                </h3>
                <p className="text-xs text-ink-muted">
                  Automatically push orders to Shiprocket and generate shipment labels & tracking upon checkout.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
              <Zap className="w-3 h-3 text-emerald-600" /> Auto-Sync Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Shiprocket Email *</label>
              <input
                type="email"
                placeholder="your-email@domain.com"
                value={shiprocketEmail}
                onChange={(e) => setShiprocketEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-bark mb-1">API Password / Key *</label>
              <input
                type="text"
                value={shiprocketPassword}
                onChange={(e) => setShiprocketPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-mono font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Pickup Location Name *</label>
              <input
                type="text"
                placeholder="e.g. home, Primary"
                value={shiprocketPickup}
                onChange={(e) => setShiprocketPickup(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
              />
            </div>
          </div>

          {/* Test Shiprocket Connection */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleTestShiprocket}
              disabled={testingShiprocket || !shiprocketEmail}
              className="px-4 py-2 bg-sand-dark text-bark hover:bg-turmeric hover:text-white transition rounded-xl text-xs font-bold border border-sand-border flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testingShiprocket ? 'animate-spin' : ''}`} />
              {testingShiprocket ? 'Testing API...' : 'Test Shiprocket Connection'}
            </button>
            {shiprocketResult && (
              <span className={`text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1.5 ${
                shiprocketResult.success ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {shiprocketResult.success ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                {shiprocketResult.success ? 'Connected Successfully!' : (shiprocketResult.error || 'Connection Failed')}
              </span>
            )}
          </div>
        </div>

        {/* Announcement Bar */}
        <div className="space-y-4 pt-4 border-t border-sand-border">
          <h3 className="font-display font-bold text-lg text-bark pb-2 border-b border-sand-border">
            Top Announcement Bar
          </h3>
          <div>
            <label className="block text-xs font-bold text-bark mb-1">Announcement Text</label>
            <input
              type="text"
              name="announcement_text"
              defaultValue={settings.announcement_text}
              className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
            />
          </div>
        </div>

        {/* Shipping & Contact */}
        <div className="space-y-4 pt-4 border-t border-sand-border">
          <h3 className="font-display font-bold text-lg text-bark pb-2 border-b border-sand-border">
            Shipping & Contact Rates
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Flat Rate Shipping (₹)</label>
              <input
                type="number"
                name="shipping_flat_rate"
                defaultValue={settings.shipping_flat_rate}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Free Shipping Threshold (₹)</label>
              <input
                type="number"
                name="free_shipping_threshold"
                defaultValue={settings.free_shipping_threshold}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl font-bold"
              />
            </div>
          </div>
        </div>

        {message && (
          <div className={`text-xs font-bold p-3 rounded-xl border flex items-center gap-2 ${
            isError ? 'text-vermilion-deep bg-vermilion-light border-vermilion' : 'text-peacock bg-peacock-surface border-peacock-light'
          }`}>
            {isError ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            {message}
          </div>
        )}

        <div className="pt-4 border-t border-sand-border flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-7 py-3 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> {loading ? 'Saving Settings...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
