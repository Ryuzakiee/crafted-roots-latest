import {createClient} from './supabase/client';
import {INITIAL_BANNERS,INITIAL_PRODUCTS,INITIAL_CATEGORIES} from './store-catalog';

export const preview=process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1';
export async function getCatalog(home=false){
  if(preview)return {products:INITIAL_PRODUCTS,categories:INITIAL_CATEGORIES,banners:INITIAL_BANNERS,sections:[]};
  const client=createClient();
  const query=(table,column)=>client.from(table).select('*').order(column,{ascending:column!=='created_at'}).abortSignal(AbortSignal.timeout(12000));
  const [items,groups,banners,sections]=await Promise.all([
    query('products','created_at'),query('categories','sort_order'),
    home?query('banners','sort_order'):null,home?query('home_sections','sort_order'):null
  ]);
  const active=result=>(result?.data||[]).filter(row=>row.is_active!==false);
  const categories=active(groups);
  const featured={...INITIAL_BANNERS[0],id:'village',cta_link:categories.some(c=>c.slug==='kondapalli-toys')?'/shop?category=kondapalli-toys':'/shop'};
  const live=active(banners);
  return {products:active(items),categories,unavailable:!!items.error,
    banners:live.length?[featured,...live]:INITIAL_BANNERS,sections:active(sections)};
}
