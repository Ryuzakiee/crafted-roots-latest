'use client';
import {useState,useRef,useEffect} from 'react';
import {ChevronLeft,ChevronRight,ZoomIn,ZoomOut,Play} from 'lucide-react';

function embed(src){
  try{
    const url=new URL(src);
    const host=url.hostname.replace(/^www\./,'');
    if(['youtube.com','m.youtube.com','youtu.be'].includes(host)){
      const id=url.searchParams.get('v')||url.pathname.split('/').pop();
      if(/^[\w-]+$/.test(id))return 'https://www.youtube-nocookie.com/embed/'+id;
    }
    if(['vimeo.com','player.vimeo.com'].includes(host)&&/\/\d+$/.test(url.pathname))return 'https://player.vimeo.com/video/'+url.pathname.split('/').pop();
  }catch{}
  return null;
}
export default function ProductGallery({images,name}){
  let list=images;
  if(typeof list==='string')try{list=JSON.parse(list)}catch{}
  const media=[list].flat().filter(Boolean).map(m=>typeof m==='string'?{url:m}:m).filter(m=>m.url);
  if(!media.length)media.push({url:'/craft/lotus.svg'});
  const [index,set]=useState(0),[zoom,setZoom]=useState(false),[direction,dir]=useState(1);
  const finger=useRef(),strip=useRef(),drag=useRef(false);
  const current=media[index]||media[0],n=media.length;
  const video=current.type==='video',player=video&&embed(current.url);
  function change(i){
    dir(i>index?1:-1);set((i+n)%n);setZoom(false)
  }
  useEffect(()=>{
    const row=strip.current;
    if(row)row.scrollTo({left:row.children[index]?.offsetLeft-row.clientWidth/2+37});
  },[index]);
  return <div className="gallery" role="region" aria-label="Product gallery"
    onKeyDown={e=>{if(e.target.tagName==='VIDEO')return;
      if(e.key==='ArrowRight')change(index+1);
      if(e.key==='ArrowLeft')change(index-1);
      if(e.key==='Escape')setZoom(false)}}>
    <div className="frame" onTouchStart={e=>{drag.current=false;finger.current=e.touches[0]}}
      onTouchEnd={e=>{
        if(!finger.current||n<2||zoom||video)return;
        const dx=e.changedTouches[0].clientX-finger.current.clientX;
        if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-finger.current.clientY)){
          drag.current=true;change(index-Math.sign(dx));
        }
      }}>
      <div key={index} className="media" style={{'--direction':direction}}>
      {video?player?<iframe src={player} title={name} allowFullScreen/>:<video controls playsInline src={current.url}/>:
        <button className={'magnify'+(zoom?' zoomed':'')} aria-label={zoom?'Zoom out':'Zoom in'} aria-pressed={zoom}
         onClick={()=>{if(!drag.current)setZoom(!zoom);drag.current=false}}
         onPointerMove={e=>{
           if(!zoom)return;
           const r=e.currentTarget.getBoundingClientRect();
           e.currentTarget.style.setProperty('--point',((e.clientX-r.x)/r.width*100)+'% '+((e.clientY-r.y)/r.height*100)+'%')
         }}>
          <img draggable="false" className={current.detail?'detail':''} src={current.url} alt={name}/>
          {zoom?<ZoomOut/>:<ZoomIn/>}
        </button>}
      </div>
      {n>1&&<>
        <button aria-label="Previous image" className="prev" onClick={()=>change(index-1)}><ChevronLeft/></button>
        <button aria-label="Next image" className="next" onClick={()=>change(index+1)}><ChevronRight/></button>
        <small aria-live="polite">{index+1} / {n}</small>
      </>}
    </div>
    {n>1&&<div className="thumbs" ref={strip}>{media.map((m,i)=><button key={i} aria-label={'View '+(m.detail?'detail':m.type==='video'?'video':'image')+' '+(i+1)} aria-pressed={i===index} onClick={()=>change(i)}>
      {m.type==='video'?<Play/>:<img src={m.url} alt="" className={m.detail?'detail':''}/>}
    </button>)}</div>}
  </div>
}
