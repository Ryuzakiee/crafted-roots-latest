'use client';
import {usePathname} from 'next/navigation';
import {useEffect} from 'react';
import Header from './Header';
import Footer from './Footer';
import MobileBottomNav from './MobileBottomNav';
import ArtisanHelplineWidget from '../storefront/ArtisanHelplineWidget';
import OfferPopupModal from '../storefront/OfferPopupModal';

export default function StoreShell({children}){
  const route=usePathname();
  useEffect(()=>{
    if(route.startsWith('/admin'))return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const main=document.getElementById('shop-content');
    const watched=new WeakSet();
    const io=new IntersectionObserver(entries=>{
      let order=0;
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        io.unobserve(entry.target);
        if(!reduce.matches)entry.target.animate([
          {opacity:0,translate:'0 19px'}, {opacity:1,translate:'0 0'}
        ],{duration:470,delay:Math.min(order++,5)*40,fill:'backwards',easing:'cubic-bezier(.18,.72,.24,1)'});
      }
    },{threshold:.04});
    function scan(){
      main.querySelectorAll('section h2,.craft-card,.collection,.story-panel,.rounded-3xl.bg-paper,main h1,.detail-story,form > div').forEach(el=>{
        if(!watched.has(el)){watched.add(el);io.observe(el)}
      });
    }
    scan();
    const changes=new MutationObserver(scan);
    changes.observe(main,{childList:true,subtree:true});
    function fallback(event){
      const el=event.target;
      if(el.tagName!=='IMG'||el.dataset.fallback)return;
      el.dataset.fallback='true';
      el.src='/craft/lotus.svg';
      el.classList.add('failed-photo');
      if(el.alt)el.title=el.alt+' — photo unavailable';
    }
    document.addEventListener('error',fallback,true);
    document.querySelectorAll('img').forEach(target=>{if(target.complete&&!target.naturalWidth)fallback({target})});
    function click(event){
      if(reduce.matches)return;
      const action=event.target.closest('button,a');
      if(!action || action.disabled)return;
      action.animate([{scale:'1'},{scale:'.94',offset:.34},{scale:'1'}],{duration:245,easing:'ease-out'});
      if(action.ariaLabel?.includes('wishlist')||action.title?.includes('Wishlist')){
        const heart=action.querySelector('svg');
        heart?.animate([{scale:1},{scale:1.55,rotate:'-12deg'},{scale:1}],{duration:420});
      }
    }
    document.addEventListener('click',click,true);
    return ()=>{document.removeEventListener('error',fallback,true);io.disconnect();changes.disconnect();document.removeEventListener('click',click,true)};
  },[route]);
  if(route.startsWith('/admin'))return children;
  return <div className="village">
    <a className="skip" href="#shop-content">Skip to content</a>
    <Header/>
    <main id="shop-content">{children}</main>
    <OfferPopupModal/><ArtisanHelplineWidget/><Footer/><MobileBottomNav/>
  </div>
}
