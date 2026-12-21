'use client';
import {useState,useEffect,useRef} from 'react';
import Link from 'next/link';
import {ArrowRight,ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';

const scenes=[
  ['Kondapalli','Stories carved','in wood.','Meet the painted wooden toys of Kondapalli, from village dancers to the bullock cart.'],
  ['Etikoppaka','A spin of','colour.','Explore lacquered tops and keepsake boxes turned by hand in Etikoppaka.'],
  ['Mysore','Scents of','Mysore.','Make time for a quiet ritual with hand-rolled sandalwood and jasmine incense.']
];
export default function HeroCarousel({banners=[]}){
  const [index,setIndex]=useState(0),[paused,setPaused]=useState(false),[hover,setHover]=useState(false);
  const [visible,setVisible]=useState(false),[intro,setIntro]=useState(true);
  const root=useRef(null),touch=useRef(null);
  useEffect(()=>{
    const mq=matchMedia('(prefers-reduced-motion: reduce)');
    function motion(){if(mq.matches)setPaused(true)}
    motion();mq.addEventListener('change',motion);
    const io=new IntersectionObserver(([e])=>setVisible(e.isIntersecting));
    io.observe(root.current);
    const sync=()=>setIntro(!!document.querySelector('dialog[open]'));
    const ob=new MutationObserver(sync);
    ob.observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});sync();
    return ()=>{mq.removeEventListener('change',motion);io.disconnect();ob.disconnect()};
  },[]);
  const count=banners.length;
  const stopped=paused||hover||intro||!visible;
  useEffect(()=>{
    if(stopped||count<2)return;
    const id=setTimeout(()=>setIndex(i=>(i+1)%count),8500);
    return ()=>clearTimeout(id);
  },[stopped,index,count]);
  const show=i=>{setPaused(true);setIndex((i+count)%count)};
  const b=banners[index];
  const sample=scenes[b?.scene];
  return <div ref={root} className={'theatre sky-'+(index%3)+(stopped?' still':'')} aria-label="Featured collections" role="region"
    onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
    onFocusCapture={e=>{if(e.target.tagName==='A')setPaused(true)}}
    onTouchStart={e=>touch.current=e.touches[0]} onTouchEnd={e=>{
      if(!touch.current)return;
      const dx=e.changedTouches[0].clientX-touch.current.clientX;
      if(Math.abs(dx)>56&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.current.clientY))show(index-Math.sign(dx));
    }}>
    {b&&<>
      <div className="rural" aria-hidden="true"/><div className="sun" aria-hidden="true"/>
      <svg viewBox="0 0 160 62" className="birds" aria-hidden="true">{[0,1,2].map(i=><path key={i} transform={'translate('+(i*56)+' '+(i===1?33:10)+')'} d="M0 0Q16 0 21 9Q32 -2 46 0Q30 4 23 16L19 16Q11 6 0 0" fill="#274a40"/>)}</svg>
      <div className="feature" key={b.id||index}>
        <div className="caption">
          <div className="kicker"><i/>{sample?sample[0]+' collection':'Featured collection'}</div>
          <h1>{sample?<>{sample[1]}<br/><em>{sample[2]}</em></>:b.title}</h1>
          <p>{sample?sample[3]:b.subtitle}</p>
          <Link className="explore" href={b.cta_link||'/shop'}>{b.cta_text||'Shop collection'} <ArrowRight size={19}/></Link>
        </div>
        <Link className={'artwork '+(sample?'':'uploaded')} href={b.cta_link||'/shop'}><img fetchPriority="high" draggable="false" src={b.image_url} alt={b.title}/></Link>
      </div>
      {count>1&&<div className="reel">
        <button aria-label="Previous collection" onClick={()=>show(index-1)}><ChevronLeft/></button>
        {banners.map((item,i)=><button key={item.id||i} aria-label={'Show '+item.title} aria-pressed={index===i} onClick={()=>show(i)}><i/></button>)}
        <button aria-label="Next collection" onClick={()=>show(index+1)}><ChevronRight/></button>
        <button aria-label={paused?'Play slideshow':'Pause slideshow'} onClick={()=>{setPaused(!paused);setHover(false)}}>{paused?<Play/>:<Pause/>}</button>
      </div>}
    </>}
  </div>
}
