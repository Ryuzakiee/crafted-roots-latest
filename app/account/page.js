'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useWishlist } from '@/lib/context/WishlistContext';
import ProductCard from '@/components/storefront/ProductCard';
import OrderProgressStepper from '@/components/storefront/OrderProgressStepper';
import { logoutAction } from '@/lib/actions/auth';
import {
  User,
  Package,
  Heart,
  MapPin,
  LogOut,
  Clock,
  CheckCircle2,
  Search,
  Plus,
  Lock,
  ArrowRight,
  UserPlus
} from 'lucide-react';
import { formatINR } from '@/lib/utils';

export default function CustomerProfilePage() {
  const [activeTab, setActiveTab] = useState('orders');
  const { wishlist } = useWishlist();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userOrders, setUserOrders] = useState([]);

  // Address State
  const [addresses, setAddresses] = useState([
    {
      id: 'addr-1',
      title: 'Home',
      fullName: 'Craft Patron',
      phone: '+91 98765 43210',
      street: '12-4 Heritage Avenue',
      city: 'Vijayawada',
      state: 'Andhra Pradesh',
      postalCode: '520001',
    }
  ]);
  const [showAddressModal, setShowAddressModal] = useState(false);

  useEffect(() => {
    async function loadUserData() {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        setUser(data.user);
        // Fetch live user orders
        const { data: ordersData } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', data.user.id)
          .order('created_at', { ascending: false });
        if (ordersData) setUserOrders(ordersData);
      }
      setLoading(false);
    }
    loadUserData();
  }, []);

  const handleAddAddressSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const newAddr = {
      id: `addr-${Date.now()}`,
      title: form.title.value || 'Home',
      fullName: form.fullName.value,
      phone: form.phone.value,
      street: form.street.value,
      city: form.city.value,
      state: form.state.value,
      postalCode: form.postalCode.value,
    };
    setAddresses([...addresses, newAddr]);
    setShowAddressModal(false);
  };

  if (loading) {
    return (
      <div className="py-20 bg-sand min-h-screen flex items-center justify-center text-bark font-display font-bold">
        Loading Customer Profile...
      </div>
    );
  }

  // If user is not logged in, render authentication prompt card
  if (!user) {
    return (
      <div className="py-16 bg-sand min-h-screen flex items-center justify-center p-4 font-body">
        <div className="bg-paper p-8 sm:p-10 rounded-3xl border border-sand-border shadow-artisanal max-w-md w-full text-center space-y-6">
          <div className="w-14 h-14 bg-turmeric-light text-turmeric-dark font-display font-black rounded-2xl flex items-center justify-center mx-auto text-2xl shadow-sm">
            <Lock className="w-7 h-7 text-turmeric-dark" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display font-black text-2xl text-bark">Customer Sign In Required</h1>
            <p className="text-xs text-ink-muted leading-relaxed">
              Please sign in to view your order history, track shipments, and access your saved wishlist.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <Link
              href="/account/login"
              className="w-full py-3.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center justify-center gap-2"
            >
              Sign In to Your Account <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/account/register"
              className="w-full py-3.5 bg-sand text-bark font-bold text-xs rounded-pill hover:bg-paper border border-sand-border transition flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4 text-turmeric" /> Create New Heritage Account
            </Link>
          </div>

          <div className="pt-4 border-t border-sand-border text-[11px] text-ink-muted flex items-center justify-between">
            <span>Placed a guest order?</span>
            <Link href="/order-lookup" className="text-turmeric-dark font-bold hover:underline">
              Guest Order Lookup →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 bg-sand min-h-screen font-body">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Profile Banner */}
        <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-turmeric text-bark-deep font-display font-black text-2xl rounded-2xl flex items-center justify-center shadow-md uppercase">
              {user.email?.[0] || 'P'}
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-turmeric-dark block">
                Craft Patron Workspace
              </span>
              <h1 className="font-display font-black text-2xl text-bark">{user.user_metadata?.full_name || 'Valued Patron'}</h1>
              <p className="text-xs text-ink-muted">{user.email}</p>
            </div>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="px-4 py-2 bg-vermilion-light text-vermilion-deep font-bold text-xs rounded-pill hover:bg-vermilion hover:text-white transition flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </form>
        </div>

        {/* Tabbed Navigation */}
        <div className="flex overflow-x-auto border-b border-sand-border gap-2 pb-1">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === 'orders'
                ? 'bg-turmeric text-white shadow-md'
                : 'bg-paper text-bark hover:bg-sand border border-sand-border'
            }`}
          >
            <Package className="w-4 h-4" /> My Orders & Tracking ({userOrders.length})
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === 'wishlist'
                ? 'bg-turmeric text-white shadow-md'
                : 'bg-paper text-bark hover:bg-sand border border-sand-border'
            }`}
          >
            <Heart className="w-4 h-4" /> Saved Wishlist ({wishlist.length})
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === 'addresses'
                ? 'bg-turmeric text-white shadow-md'
                : 'bg-paper text-bark hover:bg-sand border border-sand-border'
            }`}
          >
            <MapPin className="w-4 h-4" /> Saved Addresses ({addresses.length})
          </button>
        </div>

        {/* TAB 1: ORDERS & TRACKING */}
        {activeTab === 'orders' && (
          <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-sand-border pb-3">
              <h2 className="font-display font-bold text-xl text-bark">Your Order History</h2>
              <Link
                href="/order-lookup"
                className="text-xs text-turmeric-dark font-bold hover:underline flex items-center gap-1"
              >
                <Search className="w-3.5 h-3.5" /> Guest Order Lookup
              </Link>
            </div>

            {userOrders.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <Package className="w-12 h-12 text-turmeric mx-auto opacity-70" />
                <h3 className="font-display font-bold text-lg text-bark">No Orders Placed Yet</h3>
                <p className="text-xs text-ink-muted">Explore our authentic hand-carved Kondapalli toys, Etikoppaka lacquerware, and Mysore incense.</p>
                <Link
                  href="/shop"
                  className="inline-block px-6 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md"
                >
                  Explore Heritage Catalog
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {userOrders.map((order) => (
                  <div key={order.id} className="bg-sand p-6 rounded-3xl border border-sand-border space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-sand-border text-xs">
                      <div>
                        <span className="font-mono font-bold text-bark text-base">Order #{order.order_number}</span>
                        <span className="text-ink-light block text-[11px]">Placed on {new Date(order.created_at).toLocaleDateString('en-IN')}</span>
                      </div>
                      <span className="font-display font-bold text-bark text-base">{formatINR(order.total_amount)}</span>
                    </div>

                    {/* 5-Step Stepper Component */}
                    <OrderProgressStepper
                      status={order.status}
                      trackingNumber={order.tracking_number}
                      trackingUrl={order.tracking_url}
                      orderDate={order.created_at}
                    />

                    {/* Ordered Items List */}
                    <div className="space-y-2 pt-2">
                      <h4 className="font-bold text-xs text-bark">Purchased Crafts:</h4>
                      <div className="space-y-2">
                        {order.items?.map((it, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs bg-paper p-3 rounded-xl border border-sand-border">
                            <span className="font-bold text-bark">{it.name} (x{it.quantity})</span>
                            <span className="font-bold text-bark">{formatINR((it.unit_price || it.price) * it.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SAVED WISHLIST */}
        {activeTab === 'wishlist' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-bark flex items-center gap-2">
                <Heart className="w-5 h-5 text-vermilion fill-vermilion" /> Your Saved Crafts
              </h2>
              <span className="text-xs font-semibold text-ink-muted">{wishlist.length} Items Saved</span>
            </div>

            {wishlist.length === 0 ? (
              <div className="bg-paper p-12 rounded-3xl text-center border border-sand-border space-y-3">
                <Heart className="w-12 h-12 text-vermilion mx-auto opacity-60" />
                <h3 className="font-display font-bold text-lg text-bark">Your Wishlist is Empty</h3>
                <p className="text-xs text-ink-muted">Tap the heart icon on any product to save it here for later.</p>
                <Link href="/shop" className="inline-block px-6 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill">
                  Browse Crafts
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlist.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SAVED ADDRESSES */}
        {activeTab === 'addresses' && (
          <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-sand-border pb-3">
              <h2 className="font-display font-bold text-xl text-bark">Saved Shipping Addresses</h2>
              <button
                onClick={() => setShowAddressModal(true)}
                className="px-4 py-2 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add New Address
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div key={addr.id} className="bg-sand p-4 rounded-2xl border border-sand-border space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-bark">
                    <span>{addr.title}</span>
                    <span className="text-[10px] bg-turmeric-light text-turmeric-dark px-2 py-0.5 rounded-full">Default</span>
                  </div>
                  <p className="font-bold text-bark">{addr.fullName} ({addr.phone})</p>
                  <p className="text-ink-muted leading-relaxed">{addr.street}, {addr.city}, {addr.state} - {addr.postalCode}</p>
                </div>
              ))}
            </div>

            {/* Address Modal */}
            {showAddressModal && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-paper p-6 rounded-3xl max-w-md w-full border-2 border-turmeric shadow-2xl space-y-4">
                  <h3 className="font-display font-bold text-lg text-bark border-b border-sand-border pb-2">
                    Add Delivery Address
                  </h3>
                  <form onSubmit={handleAddAddressSubmit} className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold mb-1">Address Label (Home / Work)</label>
                      <input name="title" defaultValue="Home" className="w-full p-2 bg-sand border border-sand-border rounded-xl" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Full Name</label>
                      <input name="fullName" required className="w-full p-2 bg-sand border border-sand-border rounded-xl" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Phone Number</label>
                      <input name="phone" required className="w-full p-2 bg-sand border border-sand-border rounded-xl" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Street Address</label>
                      <input name="street" required className="w-full p-2 bg-sand border border-sand-border rounded-xl" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold mb-1">City</label>
                        <input name="city" required className="w-full p-2 bg-sand border border-sand-border rounded-xl" />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Pincode</label>
                        <input name="postalCode" required className="w-full p-2 bg-sand border border-sand-border rounded-xl" />
                      </div>
                    </div>
                    <input type="hidden" name="state" value="Andhra Pradesh" />

                    <div className="flex justify-end gap-2 pt-2">
                      <button type="button" onClick={() => setShowAddressModal(false)} className="px-4 py-2 bg-sand text-ink-muted rounded-pill font-bold">
                        Cancel
                      </button>
                      <button type="submit" className="px-5 py-2 bg-turmeric text-white rounded-pill font-bold">
                        Save Address
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
