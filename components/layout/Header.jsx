'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ShoppingBag, User, Search, Menu, X, Heart } from 'lucide-react';
import { useWishlist } from '@/lib/context/WishlistContext';
import { useCart } from '@/lib/context/CartContext';
import CartDrawer from '@/components/storefront/CartDrawer';
import { createClient } from '@/lib/supabase/client';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { totalItems, toggleCart } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [siteSettings, setSiteSettings] = useState(null);

  useEffect(() => {
    if(process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1')return;
    async function loadSettings() {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('site_settings').select('store_name,logo_url,announcement_text,is_announcement_active').eq('id', 1).maybeSingle();
        if (data) setSiteSettings(data);
      } catch (e) {
        console.warn('Failed to load site settings', e);
      }
    }
    loadSettings();

  }, []);
  const {wishlist}=useWishlist();
  const [panel,setPanel]=useState('');
  const close=()=>setPanel('');
  useEffect(()=>{close()},[pathname]);
  useEffect(()=>{
    const exit=e=>{if(e.key==='Escape')close()};
    document.addEventListener('keydown',exit);
    return ()=>document.removeEventListener('keydown',exit);
  },[]);
  const links=[['Shop all','/shop'],['Our story','/about'],['Track order','/order-lookup'],['Contact','/contact']];
  const menu=links.map(([title,url])=><Link key={url} href={url} aria-current={pathname===url?'page':undefined} onClick={close}>{title}</Link>);
  return <>
    {siteSettings?.is_announcement_active!==false && <div className="news"><i/>{siteSettings?.announcement_text || 'Free shipping across India on orders of ₹1,499 and above'}<i/></div>}
    <header className="mast">
      <div className="mast-inner">
        <button className="menu-toggle" aria-label="Menu" aria-expanded={panel==='menu'} onClick={()=>setPanel(panel==='menu'?'':'menu')}>{panel==='menu'?<X/>:<Menu/>}</button>
        <Link className="brand" href="/" onClick={close}><img src={siteSettings?.logo_url||'/craft/lotus.svg'} alt=""/><span>{siteSettings?.store_name && siteSettings.store_name!=='Crafted Roots'?siteSettings.store_name:<>Crafted <em>Roots</em></>}</span></Link>
        <nav>{menu}</nav>
        <div className="actions">
          <button aria-label="Search" aria-expanded={panel==='search'} onClick={()=>setPanel(panel==='search'?'':'search')}>{panel==='search'?<X/>:<Search/>}</button>
          <Link href="/account" aria-label="Account"><User/></Link>
          <Link href="/wishlist" aria-label="Wishlist"><Heart/>{wishlist.length>0&&<b>{wishlist.length}</b>}</Link>
          <button aria-label="Shopping Cart" onClick={()=>{close();toggleCart()}}><ShoppingBag/><span>Bag</span><strong key={totalItems}>{totalItems}</strong></button>
        </div>
      </div>
      {panel&&<div className="panel">
        {panel==='menu'?<nav>{menu}</nav>:<form onSubmit={e=>{e.preventDefault();router.push('/shop?q='+encodeURIComponent(searchQuery.trim()));close()}}>
          <Search/><input autoFocus type="search" aria-label="Search crafts" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="Search toys, incense, materials…"/><button>Search</button>
        </form>}
      </div>}
    </header>
    <CartDrawer/>
  </>
}