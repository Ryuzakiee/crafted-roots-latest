'use client';

import { formatINR } from '@/lib/utils';

export default function VariantSelector({ variants = [], selectedVariant, onSelect }) {
  if (!variants || variants.length === 0) return null;

  return (
    <div className="space-y-4">
      {variants.map((vGroup, idx) => (
        <div key={idx} className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-bark font-body">
            Select {vGroup.name}
          </label>
          <div className="flex flex-wrap gap-2.5">
            {vGroup.options.map((opt, optIdx) => {
              const isSelected = selectedVariant?.label === opt.label;
              return (
                <button
                  aria-pressed={isSelected} key={optIdx}
                  type="button"
                  onClick={() => onSelect(opt)}
                  className={`px-4 py-2 rounded-2xl text-xs font-semibold border transition-all duration-200 flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-turmeric text-white border-turmeric shadow-md'
                      : 'bg-paper text-bark border-sand-border hover:border-turmeric hover:bg-turmeric-surface'
                  }`}
                >
                  <span>{isSelected?'✓ ':''}{opt.label}</span>
                  {opt.price_delta > 0 && (
                    <span className={`text-[10px] ${isSelected ? 'text-white/90' : 'text-turmeric-dark font-bold'}`}>
                      (+{formatINR(opt.price_delta)})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
