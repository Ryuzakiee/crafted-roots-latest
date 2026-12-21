'use client';

import { useState } from 'react';
import { Plus, Trash2, Tag } from 'lucide-react';

export default function VariantEditor({ value = [], onChange }) {
  const [variants, setVariants] = useState(value || []);

  const addVariantGroup = () => {
    const updated = [
      ...variants,
      {
        name: 'Option Group',
        options: [{ label: 'Standard', price_delta: 0 }]
      }
    ];
    setVariants(updated);
    if (onChange) onChange(updated);
  };

  const removeVariantGroup = (groupIndex) => {
    const updated = variants.filter((_, idx) => idx !== groupIndex);
    setVariants(updated);
    if (onChange) onChange(updated);
  };

  const updateGroupName = (groupIndex, name) => {
    const updated = [...variants];
    updated[groupIndex].name = name;
    setVariants(updated);
    if (onChange) onChange(updated);
  };

  const addOption = (groupIndex) => {
    const updated = [...variants];
    updated[groupIndex].options.push({ label: 'New Option', price_delta: 0 });
    setVariants(updated);
    if (onChange) onChange(updated);
  };

  const removeOption = (groupIndex, optionIndex) => {
    const updated = [...variants];
    updated[groupIndex].options = updated[groupIndex].options.filter((_, idx) => idx !== optionIndex);
    setVariants(updated);
    if (onChange) onChange(updated);
  };

  const updateOption = (groupIndex, optionIndex, field, val) => {
    const updated = [...variants];
    updated[groupIndex].options[optionIndex][field] = field === 'price_delta' ? parseFloat(val || '0') : val;
    setVariants(updated);
    if (onChange) onChange(updated);
  };

  return (
    <div className="space-y-4 bg-sand p-4 rounded-2xl border border-sand-border">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-bark font-body flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-turmeric" /> Product Variants (Size, Pack, Fragrance options)
        </label>
        <button
          type="button"
          onClick={addVariantGroup}
          className="px-3 py-1.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-xs flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add Option Group
        </button>
      </div>

      {variants.length === 0 ? (
        <p className="text-xs text-ink-muted text-center py-4 bg-paper rounded-xl border border-dashed border-sand-border">
          No variants added. Click above to add options like Size (e.g. 8-inch, 12-inch) with price deltas.
        </p>
      ) : (
        variants.map((group, gIdx) => (
          <div key={gIdx} className="bg-paper p-4 rounded-xl border border-sand-border space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <input
                type="text"
                value={group.name}
                onChange={(e) => updateGroupName(gIdx, e.target.value)}
                placeholder="Option Group Name (e.g. Size, Fragrance)"
                className="font-bold text-xs text-bark bg-sand px-3 py-1.5 rounded-lg border border-sand-border focus:outline-none focus:border-turmeric flex-1"
              />
              <button
                type="button"
                onClick={() => removeVariantGroup(gIdx)}
                className="text-vermilion hover:text-vermilion-dark p-1 text-xs"
                title="Remove group"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Options list */}
            <div className="space-y-2 pl-2">
              {group.options.map((opt, oIdx) => (
                <div key={oIdx} className="flex items-center gap-2 text-xs">
                  <input
                    type="text"
                    value={opt.label}
                    onChange={(e) => updateOption(gIdx, oIdx, 'label', e.target.value)}
                    placeholder="Option Label (e.g. 8-inch)"
                    className="flex-1 px-3 py-1.5 bg-sand border border-sand-border rounded-lg focus:outline-none focus:border-turmeric"
                  />
                  <div className="flex items-center gap-1">
                    <span className="text-ink-muted font-semibold">+₹</span>
                    <input
                      type="number"
                      value={opt.price_delta}
                      onChange={(e) => updateOption(gIdx, oIdx, 'price_delta', e.target.value)}
                      placeholder="0"
                      className="w-20 px-2 py-1.5 bg-sand border border-sand-border rounded-lg focus:outline-none focus:border-turmeric font-bold"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeOption(gIdx, oIdx)}
                    className="text-ink-muted hover:text-vermilion p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => addOption(gIdx)}
                className="text-[11px] text-turmeric-dark font-bold hover:underline block pt-1"
              >
                + Add Option to {group.name}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
