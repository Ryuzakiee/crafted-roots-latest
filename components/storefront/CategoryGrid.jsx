import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';

export default function CategoryGrid({categories=[]}){
  return <div className="collections">
    {categories.map((c,i)=><Link className="collection" key={c.id} href={'/shop?category='+encodeURIComponent(c.slug)}>
      <img alt="" loading="lazy" src={c.image_url||'/craft/lotus.svg'}/>
      <div><small>0{i+1}</small><h3>{c.name}</h3><ArrowUpRight/></div>
    </Link>)}
  </div>
}
