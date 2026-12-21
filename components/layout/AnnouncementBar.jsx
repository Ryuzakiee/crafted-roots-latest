'use client';

import { Sparkles } from 'lucide-react';

export default function AnnouncementBar({
  text = "✨ Free Shipping across India on orders over ₹1,499 | Authentic GI-Tagged Handicrafts Direct from Artisan Families",
  theme = "turmeric"
}) {
  const themeClasses = {
    turmeric: "bg-turmeric text-bark-deep font-medium",
    peacock: "bg-peacock text-white font-medium",
    bark: "bg-bark text-turmeric-light font-medium",
    vermilion: "bg-vermilion text-white font-medium"
  };

  return (
    <div className={`w-full py-2 px-4 text-center text-xs sm:text-sm shadow-inner transition-colors duration-300 ${themeClasses[theme] || themeClasses.turmeric}`}>
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
        <Sparkles className="w-4 h-4 animate-pulse shrink-0" />
        <span className="truncate">{text}</span>
      </div>
    </div>
  );
}
