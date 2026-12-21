import Details from './Details';
import {getCatalog,preview} from '@/lib/catalog-server';
import {createClient} from '@/lib/supabase/client';
export const dynamic='force-dynamic';
export default async function Page({params}){
 const {products,unavailable}=await getCatalog();
 const product=products.find(p=>p.slug===params.slug||p.id===params.slug);
 if(!product)return <div className="p-12 text-center">{unavailable?'The catalog is temporarily unavailable.':'This piece is unavailable.'} <a href="/shop" className="underline">Browse the collection</a></div>;
 const reviews=preview?[]:(await createClient().from('reviews').select('id,product_id,user_name,rating,comment').eq('product_id',product.id).eq('is_approved',true).order('created_at',{ascending:false})).data||[];
 return <Details key={product.id} product={product} allProducts={products} reviews={reviews}/>;
}
