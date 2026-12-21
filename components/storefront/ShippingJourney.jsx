'use client';
import {useRef,useEffect} from 'react';

// Draw the intro cart with wheel angles and ox gait tied to actual travel.
function draw(g,position,speed){
 const {sin,cos,PI}=Math;
function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()}
function fill(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
function stroke(d,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke(new Path2D(d))}
function pivot(x,y,a){g.translate(x,y);g.rotate(a);g.translate(-x,-y)}

 const scale=0.157, distance=position*330, start=34, ground=38;
 const phase=distance/(scale*23),idle=phase*.2;
 const cream='#fff1c7',red='#b2361c',gold='#f5ae25',teal='#0c5348',ink='#432519';
 g.save();g.translate(start+distance,ground);g.scale(scale,scale);g.translate(-203,0);
 oval(199,-4,190,10,'#67341842');
 function wheel(x,y,a,dark){
  g.save();g.translate(x,y);g.rotate(a);
  oval(0,0,54,54,ink);oval(0,0,51,51,dark?'#874121':teal);
  oval(0,0,41,41,gold);oval(0,0,37,37,'#86381d');
  for(let i=0;i<12;i++){
   g.rotate(PI/6);stroke('M0 0V-39',cream,5);
   stroke('M0 -45V-48',cream,3)
  }
  oval(0,0,15,15,red);oval(0,0,9,9,gold);oval(0,0,4,4,ink);
  g.restore()
 }
 wheel(64,-65,distance/54,true);
 const bounce=2.6*sin(phase*2)*speed;
 g.save();g.translate(0,bounce);
 stroke('M114 -77L328 -105','#743917',12);
 stroke('M114 -81L328 -109',gold,3);
 // Tied bundles, timber bed and painted rails.
 for(const [a,b] of [[56,-130],[109,-130],[78,-173]]){
  g.save();g.translate(a,b);
  fill('M-42 22Q-51 -20 -12 -26L-19 -39L5 -38L0 -27Q38 -28 42 21Z','#bf6b26');
  fill('M-40 17Q-42 -20 -10 -26Q16 -27 29 17Z','#efad47');
  stroke('M-17 -30H2M-30 -11Q0 -4 25 -13M-12 -25L-7 17','#96501d',3);g.restore()
 }
 fill('M9 -115H186L177 -80H29Z',red);
 stroke('M6 -114H191M23 -84H181',gold,6);
 for(let i=0;i<8;i++)stroke('M'+(15+i*20)+' -155v49',red,6);
 stroke('M11 -147H143',teal,8);
 for(let i=0;i<9;i++)oval(26+i*17,-99,4,4,cream);
 const wave=sin(idle*1.42),pull=cos(idle*1.42);
 stroke('M157 -117L197 -107L190 -73',ink,15);
 stroke('M157 -119L193 -107L186 -81',cream,14);
 g.save();pivot(157,-117,.09*wave);
 fill('M143 -174Q127 -155 135 -115H178L172 -171Z',teal);
 stroke('M146 -172L162 -117',gold,5);
 g.save();pivot(160,-169,.105*sin(idle*1.42+.9));
 oval(156,-190,21,23,ink);oval(163,-188,18,21,'#db7933');
 fill('M176 -193L186 -185L177 -183Z','#db7933');
 oval(172,-192,2.7,3,ink);stroke('M162 -182Q171 -187 180 -181',ink,4);
 fill('M132 -194Q125 -230 163 -228Q188 -225 185 -202L136 -194L132 -166L122 -170Z',red);
 stroke('M135 -200L182 -210M143 -221L160 -206',gold,4);g.restore();
 const hand=202+10*pull,hy=-153+13*wave;
 stroke("M161 -151L181 -131L"+hand+" "+hy,ink,15);
 stroke('M161 -151L181 -131L'+hand+' '+hy,'#de7e33',11);
 stroke('M157 -155L168 -142','#3d8764',15);
 stroke('M'+hand+' '+hy+'q29 -45 52 -64',ink,3);
 stroke('M'+hand+' '+hy+'Q260 -83 365 -115',red,3);
 g.restore();g.restore();
 wheel(94,-54,distance/54,false);
 function ox(far){
  g.save();g.translate(far?19:0,far?-13:0);
  const white=far?'#d5ab70':'#fff0cc',shade=far?'#9e7045':'#ca914e';
  const pace=phase+(far?PI:0);
  for(let i=0;i<4;i++){
   const X=[243,265,307,325][i],r=pace+(i===0||i===3?PI:0);
   const dx=14*sin(r)*speed,dy=-10*Math.max(0,cos(r))*speed;
   stroke('M'+X+' -71l'+(dx*.22-4)+' 34L'+(X+dx)+' '+(dy-6),i%2?white:shade,12);
   stroke('M'+(X+dx-2)+' '+(dy-4)+'h10',ink,8)
  }
  g.translate(0,1.6*sin(pace*2)*speed);
  stroke('M246 -102Q219 -97 '+(219+8*sin(idle))+' -47',shade,5);
  oval(219+8*sin(idle),-44,5,9,ink);
  fill('M232 -63Q217 -117 256 -118L293 -115Q313 -150 331 -124L352 -125L326 -68Q270 -53 232 -63',white);
  fill('M251 -119L291 -117L287 -80Q265 -70 251 -87Z',red);
  stroke('M257 -116V-91Q269 -81 282 -89L286 -114',gold,4);oval(270,-102,6,6,cream);
  g.save();pivot(328,-106,.076*sin(idle+(far?1:0))+.08*speed*sin(pace));
  fill('M313 -90L340 -143Q350 -151 365 -135L385 -100Q383 -83 363 -93L339 -107L328 -73Z',white);
  fill('M343 -132Q322 -157 333 -184Q340 -155 352 -137M351 -135Q365 -145 364 -180Q378 -148 359 -130Z',red);
  stroke('M337 -151L342 -144M363 -150L359 -144',gold,5);
  fill('M345 -126Q314 -148 316 -125Q327 -115 345 -126',shade);
  oval(357,-123,4,4,ink);oval(377,-97,10,7,shade);oval(380,-98,2,2,ink);
  stroke('M338 -135L365 -96L378 -106',red,4);stroke('M316 -120L337 -97',teal,10);
  oval(336,-91,6,7,gold);g.restore();g.restore()
 }
 ox(true);ox(false);g.restore()
}

export default function ShippingJourney({progress}){
 const canvas=useRef(null),previous=useRef(0);
 useEffect(()=>{
   const g=canvas.current.getContext('2d');
   const start=performance.now(),from=previous.current,delta=progress/100-from;
   const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
   let id;
   function ride(now){
     const t=reduce?1:Math.min(1,(now-start)/(450+650*Math.abs(delta)));
     const p=from+delta*t*t*(3-2*t);
     previous.current=p;
     g.setTransform(3,0,0,3,0,0);
     g.clearRect(0,0,400,46);
     g.fillStyle='#efd4a0';g.fillRect(0,39,400,4);
     g.fillStyle='#a83e20';g.fillRect(0,39,p*400,4);
     draw(g,p,Math.sin(t*Math.PI));
     if(t<1)id=requestAnimationFrame(ride);
   }
   id=requestAnimationFrame(ride);
   return ()=>cancelAnimationFrame(id);
 },[progress]);
 return <canvas aria-hidden="true" ref={canvas} width="1200" height="138" className="w-full"/>;
}
