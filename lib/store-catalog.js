// Local sample assets. Database media and admin-managed sections retain their own URLs.
import * as seed from './seed-data';
export * from './seed-data';
const craft=['/intro/cart.webp','/craft/avatars.webp','/craft/tops.webp','/craft/pot.webp','/craft/sandal.webp','/craft/jasmine.webp'];
const banners=[craft[0],craft[2],craft[5]];
export const INITIAL_BANNERS=seed.INITIAL_BANNERS.map((b,scene)=>({...b,scene,image_url:banners[scene]}));
export const INITIAL_CATEGORIES=seed.INITIAL_CATEGORIES.map((c,i)=>({...c,image_url:i?banners[i]:'/intro/couple.webp'}));
export const INITIAL_PRODUCTS=seed.INITIAL_PRODUCTS.map((p,i)=>({...p,images:[
  {url:craft[i],type:'image'},
  {url:craft[i],type:'image',detail:true},
  ...(i===0?[{url:'/craft/cart-scene.webp',type:'image'}]:i===1?[{url:'/craft/studio2.webp',type:'image'}]:[])
]}));
