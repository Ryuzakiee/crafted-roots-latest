'use client';

import { useEffect, useRef } from 'react';

export default function Opening({ variant = 1 }) {
  const modal = useRef(null);
  useEffect(() => {
    const dialog = modal.current;
    const key = 'crafted-roots:opening:v4';
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || window.location.hash || window.scrollY > 0) return;
    try { if (sessionStorage.getItem(key)) return; } catch {}

    const frame = dialog.querySelector('iframe');
    const root = document.documentElement;
    const overflow = root.style.overflow;
    let closing = false;
    let timeout;
    function close() {
      dialog.close();
      root.style.overflow = overflow;
      frame.removeAttribute('src');
    }
    function finish() {
      if (closing) return;
      closing = true;
      clearTimeout(timeout);
      try { sessionStorage.setItem(key, '1'); } catch {}
      if (motion.matches) return close();
      const fade = dialog.animate([{opacity:1}, {opacity:0}], {duration:380, easing:'ease-out'});
      fade.onfinish = close;
    }
    function receive(event) {
      if (event.origin === location.origin && event.source === frame.contentWindow &&
          event.data === 'crafted-intro-end') finish();
    }
    function cancel(event) { event.preventDefault(); finish(); }
    window.addEventListener('message', receive);
    dialog.addEventListener('cancel', cancel);
    motion.addEventListener('change', finish);
    frame.src = `/intro/index.html?v=${variant}`;
    dialog.showModal();
    root.style.overflow = 'hidden';
    timeout = setTimeout(finish, 8500);
    return () => {
      window.removeEventListener('message', receive);
      motion.removeEventListener('change', finish);
      dialog.removeEventListener('cancel', cancel);
      clearTimeout(timeout);
      dialog.getAnimations().forEach(a => a.cancel());
      close();
    };
  }, [variant]);

  return (
    <dialog ref={modal} aria-label="Welcome to Crafted Roots"
      style={{margin:0, padding:0, border:0, width:'100%', height:'100%', maxWidth:'none', maxHeight:'none', background:'#faebcc'}}
      className="backdrop:bg-transparent">
      <iframe title="Crafted Roots animated introduction" className="block w-full h-full border-0" />
    </dialog>
  );
}
