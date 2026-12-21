import Shop from './Shop';
import {getCatalog} from '@/lib/catalog-server';
export const dynamic='force-dynamic';
export default async function Page(){
 const {products,categories,unavailable}=await getCatalog();
 if(unavailable)return <div className="p-12 text-center" role="alert">We couldn’t load the collection. <a href="/shop" className="underline">Try again</a></div>;
 return <Shop products={products} categories={categories}/>;
}
