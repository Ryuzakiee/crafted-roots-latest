export function validateLines(lines,products){
  const remaining=new Map(products.map(p=>[p.id,p.stock??Infinity]));
  return lines.map(line=>{
    const p=products.find(p=>p.id===line.productId&&p.is_active!==false);
    if(!p)throw new Error('A product is unavailable. Please update your basket.');
    const qty=line.quantity;
    if(!Number.isSafeInteger(qty)||qty<1||qty>remaining.get(p.id))throw new Error('Please check the available quantity for '+p.name+'.');
    remaining.set(p.id,remaining.get(p.id)-qty);
    const options=(p.variants||[]).flatMap(v=>v.options||[]);
    const option=options.find(o=>o.label===line.variantLabel);
    if((options.length||line.variantLabel)&&!option)throw new Error('Choose an available option for '+p.name+'.');
    const price=Number(p.sale_price||p.price)+Number(option?.price_delta||0);
    if(!Number.isFinite(price)||price<0||price!==Number(line.unitPrice))throw new Error('The price changed. Please remove and re-add '+p.name+'.');
    const image=p.images?.[0];
    return {product_id:p.id,name:p.name,slug:p.slug,unit_price:price,variant_label:option?.label||null,quantity:qty,image_url:image?.url||image||''};
  });
}
export function eligible(coupon,subtotal){
 return !!coupon?.is_active&&(!coupon.expires_at||Date.parse(coupon.expires_at)>Date.now())&&
   (coupon.max_uses==null||Number(coupon.current_uses||0)<Number(coupon.max_uses))&&subtotal>=Number(coupon.min_order_amount||0);
}
export function quote(subtotal,coupon){
 const freeShippingThreshold=1499;
 const shippingFee=subtotal===0||subtotal>=freeShippingThreshold?0:99;
 const value=eligible(coupon,subtotal)?Number(coupon.discount_value):0;
 const discountAmount=Math.min(subtotal,coupon?.discount_type==='percent'?Math.round(subtotal*value/100):value);
 return {discountAmount,shippingFee,freeShippingThreshold,totalAmount:subtotal-discountAmount+shippingFee};
}
