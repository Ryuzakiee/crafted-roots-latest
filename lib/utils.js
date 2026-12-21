import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function generateOrderNumber() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `CR-${randomDigits}`;
}

export function getImageUrl(item, fallback = 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80') {
  if (!item) return fallback;
  if (typeof item === 'string') return item;
  if (typeof item === 'object' && item.url) return item.url;
  return fallback;
}

export function getCroppedImg(imageSrc, pixelCrop, targetWidth, targetHeight) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = imageSrc;
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth || pixelCrop.width;
      canvas.height = targetHeight || pixelCrop.height;
      const ctx = canvas.getContext('2d');

      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        canvas.width,
        canvas.height
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Canvas is empty'));
            return;
          }
          const fileUrl = URL.createObjectURL(blob);
          resolve({ blob, fileUrl });
        },
        'image/jpeg',
        0.92
      );
    };
    image.onerror = (error) => reject(error);
  });
}
