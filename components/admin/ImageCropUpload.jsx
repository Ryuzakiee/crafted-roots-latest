'use client';

import { useState, useRef, useEffect } from 'react';
import { Crop, ZoomIn, ZoomOut, Upload, Check, X, Image as ImageIcon, Sliders, Maximize2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function ImageCropUpload({
  label = "Upload & Crop Image",
  value = "",
  onChange,
  aspect = 1,
  targetWidth = 800,
  targetHeight = 800,
  recommendedText = "Recommended dimensions",
  bucket = "media"
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [imageObj, setImageObj] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(value);

  // Dynamic Output Dimension state (default to 800x800 or props, but customizable by user)
  const [outW, setOutW] = useState(targetWidth);
  const [outH, setOutH] = useState(targetHeight);
  const [selectedRatio, setSelectedRatio] = useState(aspect === (16/9) ? '16:9' : '1:1');

  const stageCanvasRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setPreviewUrl(value);
  }, [value]);

  useEffect(() => {
    setOutW(targetWidth);
    setOutH(targetHeight);
  }, [targetWidth, targetHeight]);

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          setImageObj(img);
          setZoom(1);
          setOffset({ x: 0, y: 0 });
          setIsOpen(true);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }
  };

  // Preset Resolution Handlers (800x800, 1000x1000, 1200x1200, 1600x900)
  const applyPreset = (w, h, ratioLabel) => {
    setOutW(w);
    setOutH(h);
    setSelectedRatio(ratioLabel);
  };

  const currentAspect = outW / outH;

  // Real-Time Canvas Stage Rendering matching specified aspect ratio & target resolution
  useEffect(() => {
    if (!isOpen || !imageObj || !stageCanvasRef.current) return;

    const canvas = stageCanvasRef.current;
    const ctx = canvas.getContext('2d');

    const stageW = 460;
    const stageH = 320;

    canvas.width = stageW;
    canvas.height = stageH;

    // Background fill
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, 0, stageW, stageH);

    // Compute Image draw size
    const imgAspect = imageObj.width / imageObj.height;
    let renderW, renderH;

    if (imgAspect > (stageW / stageH)) {
      renderH = stageH * zoom;
      renderW = stageH * imgAspect * zoom;
    } else {
      renderW = stageW * zoom;
      renderH = (stageW / imgAspect) * zoom;
    }

    const drawX = (stageW - renderW) / 2 + offset.x;
    const drawY = (stageH - renderH) / 2 + offset.y;

    ctx.drawImage(imageObj, drawX, drawY, renderW, renderH);

    // Compute Crop Frame Box dimensions based on current aspect ratio
    let cropW, cropH;
    const maxBoxW = stageW - 40;
    const maxBoxH = stageH - 40;

    if (currentAspect >= (maxBoxW / maxBoxH)) {
      cropW = maxBoxW;
      cropH = maxBoxW / currentAspect;
    } else {
      cropH = maxBoxH;
      cropW = maxBoxH * currentAspect;
    }

    const cropX = (stageW - cropW) / 2;
    const cropY = (stageH - cropH) / 2;

    // Dark mask outside crop box
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, stageW, cropY);
    ctx.fillRect(0, cropY + cropH, stageW, stageH - (cropY + cropH));
    ctx.fillRect(0, cropY, cropX, cropH);
    ctx.fillRect(cropX + cropW, cropY, stageW - (cropX + cropW), cropH);

    // Golden Crop Box Border
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.strokeRect(cropX, cropY, cropW, cropH);

    // Corner Accents
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    const lineLen = 14;
    ctx.beginPath(); ctx.moveTo(cropX, cropY + lineLen); ctx.lineTo(cropX, cropY); ctx.lineTo(cropX + lineLen, cropY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cropX + cropW - lineLen, cropY); ctx.lineTo(cropX + cropW, cropY); ctx.lineTo(cropX + cropW, cropY + lineLen); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cropX, cropY + cropH - lineLen); ctx.lineTo(cropX, cropY + cropH); ctx.lineTo(cropX + lineLen, cropY + cropH); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cropX + cropW - lineLen, cropY + cropH); ctx.lineTo(cropX + cropW, cropY + cropH); ctx.lineTo(cropX + cropW, cropY + cropH - lineLen); ctx.stroke();

  }, [isOpen, imageObj, zoom, offset, currentAspect]);

  const handlePointerDown = (e) => {
    setIsDragging(true);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setDragStart({ x: clientX - offset.x, y: clientY - offset.y });
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setOffset({
      x: clientX - dragStart.x,
      y: clientY - dragStart.y
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  // Crop & Save: Extracts EXACTLY what is inside the Crop Box
  const handleCropAndSave = async () => {
    if (!stageCanvasRef.current || !imageObj) return;
    setUploading(true);

    try {
      const stageW = 460;
      const stageH = 320;

      let cropW, cropH;
      const maxBoxW = stageW - 40;
      const maxBoxH = stageH - 40;

      if (currentAspect >= (maxBoxW / maxBoxH)) {
        cropW = maxBoxW;
        cropH = maxBoxW / currentAspect;
      } else {
        cropH = maxBoxH;
        cropW = maxBoxH * currentAspect;
      }

      const cropX = (stageW - cropW) / 2;
      const cropY = (stageH - cropH) / 2;

      const stageCanvas = stageCanvasRef.current;
      const stageCtx = stageCanvas.getContext('2d');

      const croppedImageData = stageCtx.getImageData(cropX, cropY, cropW, cropH);

      // Render onto target output canvas (800x800, 1000x1000, 1200x1200, 1600x900, etc.)
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = Number(outW) || 800;
      exportCanvas.height = Number(outH) || 800;
      const exportCtx = exportCanvas.getContext('2d');

      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = cropW;
      tempCanvas.height = cropH;
      const tempCtx = tempCanvas.getContext('2d');
      tempCtx.putImageData(croppedImageData, 0, 0);

      exportCtx.imageSmoothingQuality = 'high';
      exportCtx.drawImage(tempCanvas, 0, 0, exportCanvas.width, exportCanvas.height);

      const dataUrl = exportCanvas.toDataURL('image/jpeg', 0.92);

      exportCanvas.toBlob(async (blob) => {
        let finalUrl = dataUrl;

        try {
          const supabase = createClient();
          const fileName = `crop_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
          const { data, error } = await supabase.storage
            .from(bucket)
            .upload(fileName, blob, { contentType: 'image/jpeg', upsert: true });

          if (!error && data) {
            const { data: publicData } = supabase.storage
              .from(bucket)
              .getPublicUrl(fileName);
            if (publicData?.publicUrl) {
              finalUrl = publicData.publicUrl;
            }
          }
        } catch (storageErr) {
          console.warn('Storage upload fallback to Data URL', storageErr);
        }

        setPreviewUrl(finalUrl);
        if (onChange) onChange(finalUrl);
        setIsOpen(false);
        setUploading(false);
      }, 'image/jpeg', 0.92);

    } catch (err) {
      console.error('Cropping error:', err);
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-bark font-body">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        {/* Preview Box */}
        <div
          className="relative bg-sand border-2 border-dashed border-sand-border rounded-2xl flex items-center justify-center overflow-hidden shadow-xs group shrink-0"
          style={{ width: currentAspect > 1 ? '140px' : '96px', height: currentAspect > 1 ? '80px' : '96px' }}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Crop Preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center text-ink-light text-[11px]">
              <ImageIcon className="w-5 h-5 mb-1 text-turmeric" />
              <span>No image</span>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-turmeric text-white font-bold rounded-pill hover:bg-turmeric-dark transition shadow-sm text-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              Choose & Crop Media
            </button>
          </div>
          <p className="text-[11px] text-ink-muted flex items-center gap-1 font-semibold">
            <Crop className="w-3.5 h-3.5 text-turmeric" />
            {recommendedText} ({outW} × {outH} px)
          </p>
        </div>
      </div>

      {/* Interactive Aspect & Resolution Stage Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-paper rounded-3xl p-6 max-w-xl w-full space-y-4 shadow-2xl border border-sand-border">
            <div className="flex items-center justify-between pb-3 border-b border-sand-border">
              <div>
                <h3 className="font-display font-bold text-lg text-bark flex items-center gap-2">
                  <Maximize2 className="w-5 h-5 text-turmeric" />
                  Crop & Export Media ({outW} × {outH} px)
                </h3>
                <p className="text-xs text-ink-muted">Drag image to position | Use preset size or enter custom dimensions</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full text-ink-muted hover:text-ink hover:bg-sand"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Resolution & Aspect Ratio Presets */}
            <div className="space-y-2 bg-sand/80 p-3.5 rounded-2xl border border-sand-border">
              <span className="text-[11px] font-bold text-bark uppercase tracking-wider block">
                Select Output Dimension / Resolution:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyPreset(800, 800, '1:1')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition border ${
                    outW === 800 && outH === 800
                      ? 'bg-turmeric text-white border-turmeric'
                      : 'bg-paper text-bark border-sand-border hover:bg-turmeric-surface'
                  }`}
                >
                  800 × 800 px (1:1 Square)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(1000, 1000, '1:1')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition border ${
                    outW === 1000 && outH === 1000
                      ? 'bg-turmeric text-white border-turmeric'
                      : 'bg-paper text-bark border-sand-border hover:bg-turmeric-surface'
                  }`}
                >
                  1000 × 1000 px (1:1 HD)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(1200, 1200, '1:1')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition border ${
                    outW === 1200 && outH === 1200
                      ? 'bg-turmeric text-white border-turmeric'
                      : 'bg-paper text-bark border-sand-border hover:bg-turmeric-surface'
                  }`}
                >
                  1200 × 1200 px (1:1 Ultra)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(1600, 900, '16:9')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition border ${
                    outW === 1600 && outH === 900
                      ? 'bg-turmeric text-white border-turmeric'
                      : 'bg-paper text-bark border-sand-border hover:bg-turmeric-surface'
                  }`}
                >
                  1600 × 900 px (16:9 Banner)
                </button>
              </div>

              {/* Custom Dimensions Input */}
              <div className="flex items-center gap-3 pt-2 border-t border-sand-border mt-2">
                <span className="text-xs font-bold text-bark">Custom Size:</span>
                <input
                  type="number"
                  value={outW}
                  onChange={(e) => setOutW(Math.max(100, parseInt(e.target.value) || 100))}
                  className="w-20 px-2 py-1 text-xs bg-paper border border-sand-border rounded-lg font-bold text-center"
                  placeholder="Width"
                />
                <span className="text-xs font-bold text-ink-muted">×</span>
                <input
                  type="number"
                  value={outH}
                  onChange={(e) => setOutH(Math.max(100, parseInt(e.target.value) || 100))}
                  className="w-20 px-2 py-1 text-xs bg-paper border border-sand-border rounded-lg font-bold text-center"
                  placeholder="Height"
                />
                <span className="text-xs font-bold text-turmeric-dark">
                  px ({Math.round((outW / outH) * 100) / 100} Ratio)
                </span>
              </div>
            </div>

            {/* Stage Canvas */}
            <div
              onMouseDown={handlePointerDown}
              onMouseMove={handlePointerMove}
              onMouseUp={handlePointerUp}
              onTouchStart={handlePointerDown}
              onTouchMove={handlePointerMove}
              onTouchEnd={handlePointerUp}
              className="relative w-full h-[320px] bg-bark-deep rounded-2xl overflow-hidden cursor-move flex items-center justify-center select-none shadow-inner border border-turmeric/40"
            >
              <canvas
                ref={stageCanvasRef}
                className="w-full h-full object-contain"
              />
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-4 bg-sand p-3 rounded-2xl">
              <ZoomOut className="w-4 h-4 text-bark-light" />
              <input
                type="range"
                min="0.8"
                max="3"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full accent-turmeric cursor-pointer"
              />
              <ZoomIn className="w-4 h-4 text-bark-light" />
              <span className="text-xs font-bold text-bark min-w-[40px]">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 text-xs font-bold text-ink-muted hover:text-ink bg-sand rounded-pill"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCropAndSave}
                disabled={uploading}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md disabled:opacity-50"
              >
                {uploading ? (
                  <span>Saving Media...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" /> Save ({outW} × {outH} px)
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
