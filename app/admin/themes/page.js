'use client';

import { useState } from 'react';
import ImageCropUpload from '@/components/admin/ImageCropUpload';
import { updateActiveThemeAction } from '@/lib/actions/settings';
import { Palette, Check, Sparkles, Layout, Info } from 'lucide-react';

export default function AdminThemesPage() {
  const [activeTheme, setActiveTheme] = useState('turmeric');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [themeImage, setThemeImage] = useState('');

  const themes = [
    {
      id: 'turmeric',
      name: 'Turmeric Gold (Default)',
      desc: 'Warm golden amber inspired by Kondapalli turmeric pigments and sand canvas.',
      primaryColor: '#d97706',
      bgPreview: 'from-amber-100 to-amber-50',
      recommendedSize: 'Hero Banner: 1920 × 1080 px (16:9) | Theme Card: 800 × 400 px (2:1)',
    },
    {
      id: 'peacock',
      name: 'Peacock Royale',
      desc: 'Deep cyan and peacock green inspired by South Indian temple motifs.',
      primaryColor: '#0e7490',
      bgPreview: 'from-cyan-100 to-sky-50',
      recommendedSize: 'Hero Banner: 1920 × 1080 px (16:9) | Theme Card: 800 × 400 px (2:1)',
    },
    {
      id: 'bark',
      name: 'Bark & Clay',
      desc: 'Earthy wood bark brown inspired by natural Tella Poniki and Mysore Sandalwood.',
      primaryColor: '#451a03',
      bgPreview: 'from-stone-200 to-amber-50',
      recommendedSize: 'Hero Banner: 1920 × 1080 px (16:9) | Theme Card: 800 × 400 px (2:1)',
    },
    {
      id: 'vermilion',
      name: 'Vermilion Spice',
      desc: 'Vibrant ritual kumkum red inspired by festive Indian lac pigments.',
      primaryColor: '#dc2626',
      bgPreview: 'from-red-100 to-orange-50',
      recommendedSize: 'Hero Banner: 1920 × 1080 px (16:9) | Theme Card: 800 × 400 px (2:1)',
    },
  ];

  const handleApplyTheme = async (themeId) => {
    setLoading(true);
    setMessage('');

    const res = await updateActiveThemeAction(themeId);
    setLoading(false);

    if (res?.error) {
      setMessage(`Error: ${res.error}`);
    } else {
      setActiveTheme(themeId);
      setMessage(`Home Page Theme updated to ${themeId.toUpperCase()}!`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Visual Brand Customizer
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-bark">
            Home Page Themes & Image Dimension Recommendations
          </h1>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-peacock-surface text-peacock-dark font-bold text-xs rounded-2xl border border-peacock-light flex items-center gap-2">
          <Check className="w-4 h-4" /> {message}
        </div>
      )}

      {/* Theme Presets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {themes.map((theme) => {
          const isSelected = activeTheme === theme.id;
          return (
            <div
              key={theme.id}
              className={`bg-paper p-6 rounded-3xl border-2 transition-all duration-300 space-y-4 shadow-artisanal ${
                isSelected ? 'border-turmeric ring-4 ring-turmeric/10' : 'border-sand-border hover:border-turmeric/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full shadow-inner border border-white"
                    style={{ backgroundColor: theme.primaryColor }}
                  />
                  <div>
                    <h3 className="font-display font-bold text-base text-bark">{theme.name}</h3>
                    <span className="text-[10px] text-ink-muted uppercase font-semibold">
                      Accent Color: {theme.primaryColor}
                    </span>
                  </div>
                </div>
                {isSelected ? (
                  <span className="bg-turmeric text-bark-deep text-xs font-bold px-3 py-1 rounded-pill flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Active Theme
                  </span>
                ) : (
                  <button
                    onClick={() => handleApplyTheme(theme.id)}
                    disabled={loading}
                    className="px-4 py-1.5 bg-sand text-bark hover:bg-turmeric hover:text-white font-bold text-xs rounded-pill transition border border-sand-border"
                  >
                    Apply Theme
                  </button>
                )}
              </div>

              <p className="text-xs text-ink-muted leading-relaxed font-body">{theme.desc}</p>

              {/* Recommended Dimensions Banner */}
              <div className="bg-sand p-3 rounded-2xl border border-sand-border flex items-start gap-2 text-[11px] text-ink-muted font-semibold">
                <Info className="w-4 h-4 text-turmeric shrink-0 mt-0.5" />
                <div>
                  <span className="text-bark font-bold block">Recommended Image Dimensions:</span>
                  <span>{theme.recommendedSize}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Theme Hero Cropper Tool */}
      <div className="bg-paper p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
        <h3 className="font-display font-bold text-lg text-bark flex items-center gap-2">
          <Palette className="w-5 h-5 text-turmeric" /> Theme Background Image Cropper
        </h3>
        <p className="text-xs text-ink-muted">
          Upload custom hero backgrounds or category images for your active home theme. Adjust crop with fixed aspect ratio recommendations.
        </p>

        <div className="max-w-xl">
          <ImageCropUpload
            label="Upload & Crop Custom Theme Hero Image"
            value={themeImage}
            onChange={(url) => setThemeImage(url)}
            aspect={16 / 9}
            targetWidth={1920}
            targetHeight={1080}
            recommendedText="Recommended: 1920 × 1080 px (16:9 Full Width Widescreen)"
          />
        </div>
      </div>
    </div>
  );
}
