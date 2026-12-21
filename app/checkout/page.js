'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/context/CartContext';
import { formatINR, getImageUrl } from '@/lib/utils';
import { processCheckoutAction, verifyRazorpayPaymentAction } from '@/lib/actions/checkout';
import { ShoppingBag, Truck, ShieldCheck, Tag, ArrowRight, CheckCircle2, Lock, AlertCircle } from 'lucide-react';
import Script from 'next/script';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    subtotal,
    appliedCoupon,
    discountAmount,
    shippingFee,
    totalAmount,
    clearCart,
  } = useCart();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: 'Andhra Pradesh',
    postalCode: '',
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (cart.length === 0) {
    return (
      <div className="py-20 bg-sand min-h-screen text-center font-body">
        <div className="max-w-md mx-auto bg-paper p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
          <ShoppingBag className="w-12 h-12 text-turmeric mx-auto" />
          <h2 className="font-display font-bold text-xl text-bark">Your Basket is Empty</h2>
          <p className="text-xs text-ink-muted">Please add some handcrafted items before checkout.</p>
          <button
            onClick={() => router.push('/shop')}
            className="px-6 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill"
          >
            Explore Heritage Collection
          </button>
        </div>
      </div>
    );
  }

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if(process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1')return;
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await processCheckoutAction({
        cartItems: cart,
        expectedTotal:totalAmount,
        shippingAddress: formData,
        paymentMethod: 'razorpay',
        couponCode: appliedCoupon?.code || null,
      });

      if (res.error) {
        setLoading(false);
        setErrorMsg(res.error);
        return;
      }

      if (res.isDemoMode) {
        // Instant Demo Payment Mode completion!
        clearCart();
        router.push(`/order-confirmation/${res.orderNumber}`);
        return;
      }

      // Real Razorpay Standard Web Checkout Modal Popup
      const options = {
        key: res.keyId,
        amount: Math.round(res.amount * 100), // amount in paise
        currency: 'INR',
        name: 'Crafted Roots',
        description: `Handcrafted Heritage Order #${res.orderNumber}`,
        order_id: res.razorpayOrderId,
        image: location.origin+'/craft/lotus.svg',
        handler: async function (response) {
          try {
            // Send payment details to verification endpoint
            const verifyRes = await verifyRazorpayPaymentAction({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderNumber: res.orderNumber,
            });

            if (verifyRes.success) {
              clearCart();
              router.push(`/order-confirmation/${res.orderNumber}`);
            } else {
              setErrorMsg(verifyRes.error || 'Payment signature verification failed.');
              setLoading(false);
            }
          } catch (verifyErr) {
            console.error('Verification error:', verifyErr);
            setErrorMsg('Payment verification failed. Please contact support with Payment ID: ' + response.razorpay_payment_id);
            setLoading(false);
          }
        },
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.phone,
        },
        theme: {
          color: '#124f43',
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            setErrorMsg('Payment was cancelled. You can retry checkout anytime.');
          },
        },
      };

      if (typeof window !== 'undefined' && window.Razorpay) {
        const rzp = new window.Razorpay(options);

        rzp.on('payment.failed', function (failResponse) {
          console.error('Razorpay payment failed:', failResponse.error);
          setErrorMsg(failResponse.error?.description || 'Payment transaction failed. Please try again.');
          setLoading(false);
        });

        rzp.open();
      } else {
        // Fallback if script is loading or unavailable
        setErrorMsg('Razorpay payment gateway is initializing. Please try clicking Place Order again.');
        setLoading(false);
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setErrorMsg(err.message || 'An unexpected error occurred during checkout.');
      setLoading(false);
    }
  };

  return (
    <>
      {process.env.NEXT_PUBLIC_CRAFT_PREVIEW!=='1'&&<Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />}

      <div className="py-10 bg-sand min-h-screen font-body">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="font-display font-black text-3xl text-bark">Checkout & Shipping</h1>
            <p className="text-xs text-ink-muted">{process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'?'Preview only. Orders and payment are disabled.':'Enter your delivery address to complete your order.'}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Address Form Left */}
            <div className="lg:col-span-7">
              <form onSubmit={handleFormSubmit} className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-6">
                <div className="flex items-center gap-2 pb-3 border-b border-sand-border">
                  <Truck className="w-5 h-5 text-turmeric" />
                  <h2 className="font-display font-bold text-lg text-bark">Shipping Details</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-bark mb-1">Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      placeholder="e.g. Ananya Rao"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-bark mb-1">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        required
                        placeholder="ananya@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-bark mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-bark mb-1">Street Address / House No. *</label>
                    <input
                      type="text"
                      name="street"
                      required
                      placeholder="Door No, Street Name, Landmark"
                      value={formData.street}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-bark mb-1">City *</label>
                      <input
                        type="text"
                        name="city"
                        required
                        placeholder="Vijayawada"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-bark mb-1">State *</label>
                      <input
                        type="text"
                        name="state"
                        required
                        value={formData.state}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-bark mb-1">Pincode *</label>
                      <input
                        type="text"
                        name="postalCode"
                        required
                        placeholder="520001"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3.5 bg-vermilion-light text-vermilion-deep text-xs font-semibold rounded-xl flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading||process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'}
                  className="w-full py-4 bg-turmeric text-white font-bold text-sm rounded-pill hover:bg-turmeric-dark transition shadow-lg shadow-turmeric/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    'Opening Razorpay Secure Checkout...'
                  ) : (
                    <>
                      <Lock className="w-4 h-4" /> Place Order & Pay {formatINR(totalAmount)}
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Order Summary Right */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
                <h3 className="font-display font-bold text-lg text-bark pb-3 border-b border-sand-border">
                  Order Summary ({cart.length} items)
                </h3>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {cart.map((item) => {
                    const imgUrl = getImageUrl(item.image);
                    return (
                      <div key={item.cartKey} className="flex gap-3 items-center text-xs">
                        <img src={imgUrl} alt={item.name} className="w-12 h-12 object-cover rounded-xl bg-sand shrink-0 border border-sand-border" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-bark truncate">{item.name}</h4>
                          <span className="text-[11px] text-ink-muted">Qty: {item.quantity}</span>
                        </div>
                        <span className="font-bold text-bark">{formatINR(item.unitPrice * item.quantity)}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-sand-border space-y-2 text-xs text-ink-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold text-bark">{formatINR(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-peacock font-semibold">
                      <span>Coupon Discount</span>
                      <span>- {formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping Fee</span>
                    <span className="font-bold text-bark">
                      {shippingFee === 0 ? <span className="text-peacock">FREE</span> : formatINR(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-bark pt-2 border-t border-sand-border">
                    <span>Total Payable</span>
                    <span className="text-turmeric-dark font-display text-lg">{formatINR(totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Trust Badge */}
              <div className="bg-paper/70 p-4 rounded-2xl border border-sand-border text-center space-y-1 text-xs text-ink-muted">
                <div className="flex items-center justify-center gap-1.5 font-bold text-bark">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> 100% Secure Razorpay Checkout
                </div>
                <p className="text-[11px]">Supports UPI, Google Pay, PhonePe, Cards & NetBanking.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
