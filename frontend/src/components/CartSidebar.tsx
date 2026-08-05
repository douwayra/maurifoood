import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, ShoppingBag, MapPin, CreditCard, Loader2, Gift } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { BankilyModal } from './BankilyModal';
import type { Order } from '../types';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
}

export const CartSidebar: React.FC<CartSidebarProps> = ({ isOpen, onClose, onOrderCreated }) => {
  const { items, updateQuantity, clearCart, cartSubtotal, deliveryFee, district, setDistrict, restaurantId } = useCart();
  const { user } = useAuth();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bankily' | 'cash'>('bankily');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBankilyOpen, setIsBankilyOpen] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Promotions and Cashback states
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [useCashback, setUseCashback] = useState(false);
  const [userCashback, setUserCashback] = useState(0);

  // Pre-remplir les données de l'utilisateur connecté
  useEffect(() => {
    if (user) {
      setCustomerName(user.name);
      setCustomerPhone(user.phone);
    }
  }, [user]);

  // Récupérer le solde cashback de l'utilisateur à l'ouverture du panier
  useEffect(() => {
    if (isOpen && user) {
      api.get('/client/dashboard')
        .then(res => {
          setUserCashback(res.data.cashback_balance || 0);
        })
        .catch(err => console.error('Erreur chargement cashback panier :', err));
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleApplyCoupon = async () => {
    setCouponError(null);
    if (!couponCode.trim()) return;
    try {
      const res = await api.post('/orders/validate-coupon', {
        code: couponCode,
        subtotal: cartSubtotal
      });
      setAppliedCoupon(res.data.coupon);
    } catch (err: any) {
      setCouponError(err.response?.data?.message || 'Code promotionnel invalide.');
      setAppliedCoupon(null);
    }
  };

  // Calculs financiers du panier
  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discount_type === 'percent') {
      discount = Math.round((cartSubtotal * appliedCoupon.discount_value) / 100);
    } else {
      discount = appliedCoupon.discount_value;
    }
  }

  const subtotalAfterDiscount = Math.max(0, cartSubtotal + deliveryFee - discount);
  const cashbackUsed = useCashback ? Math.min(userCashback, subtotalAfterDiscount) : 0;
  const finalTotal = Math.round(subtotalAfterDiscount - cashbackUsed);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!customerName || !customerPhone) {
      alert('Veuillez remplir votre nom et votre numéro de téléphone.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post('/orders', {
        restaurant_id: restaurantId,
        items: items.map(i => ({ id: i.id, quantity: i.quantity })),
        district,
        customer_name: customerName,
        customer_phone: customerPhone,
        payment_method: paymentMethod,
        coupon_code: appliedCoupon ? appliedCoupon.code : null,
        use_cashback: useCashback,
      });

      const orderData: Order = response.data;
      setCreatedOrder(orderData);

      if (paymentMethod === 'bankily') {
        setIsBankilyOpen(true);
      } else {
        alert('Commande enregistrée ! Direction le suivi en direct.');
        clearCart();
        onOrderCreated(orderData);
        onClose();
      }
    } catch (err: any) {
      console.error('Erreur checkout:', err);
      alert(err.response?.data?.message || 'Erreur lors du checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBankilySuccess = async () => {
    if (!createdOrder) return;
    try {
      const response = await api.post(`/orders/${createdOrder.id}/pay`);
      const updatedOrder = response.data.order;
      
      clearCart();
      setIsBankilyOpen(false);
      onOrderCreated(updatedOrder);
      onClose();
    } catch (err) {
      console.error('Erreur validation paiement:', err);
      alert('Erreur lors de la validation du paiement.');
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fadeIn" onClick={onClose} />

        <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
          <div className="w-screen max-w-md bg-slate-900 shadow-2xl flex flex-col h-full border-l border-slate-800 text-slate-100">
            
            {/* Header */}
            <div className="px-6 py-5 bg-slate-950 flex items-center justify-between border-b border-slate-850">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-emerald-400" />
                <h2 className="text-base font-extrabold text-white">Mon Panier</h2>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500 space-y-3">
                  <ShoppingBag size={40} className="opacity-40 text-emerald-400" />
                  <p className="text-center text-xs font-semibold">Ton panier est vide.</p>
                </div>
              ) : (
                <>
                  {/* Items List */}
                  <div className="space-y-3">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Plats ajoutés</h3>
                    <div className="divide-y divide-slate-850">
                      {items.map((item) => (
                        <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-white text-xs truncate">{item.name}</h4>
                            <p className="text-emerald-400 font-extrabold text-[11px] mt-0.5">{item.price} MRU</p>
                          </div>
                          
                          {/* Quantity Selector */}
                          <div className="flex items-center gap-2 bg-slate-950 rounded-xl p-1 border border-slate-800">
                            <button 
                              onClick={() => updateQuantity(item.id, -1)}
                              className="p-1 rounded-lg hover:bg-slate-850 text-slate-400 hover:text-white transition-colors cursor-pointer"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-5 text-center text-xs font-black text-white">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.id, 1)}
                              className="p-1 rounded-lg hover:bg-slate-850 text-slate-400 hover:text-white transition-colors cursor-pointer"
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="font-extrabold text-white text-xs">{item.price * item.quantity} MRU</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Delivery Info */}
                  <div className="bg-[#070A13]/60 rounded-2xl p-4 border border-slate-850 space-y-4">
                    <h3 className="text-xs font-black text-white flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-emerald-400" /> Options de livraison
                    </h3>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[9px] font-black text-slate-500 uppercase mb-1">Quartier de livraison</label>
                        <select 
                          value={district} 
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          <option value="Tevragh Zeina">Tevragh Zeina (+40 MRU)</option>
                          <option value="Ksar">Ksar (+50 MRU)</option>
                          <option value="Sebkha">Sebkha (+60 MRU)</option>
                          <option value="Carrefour">Carrefour (+60 MRU)</option>
                          <option value="Arafat">Arafat (+65 MRU)</option>
                          <option value="Dar Naim">Dar Naim (+70 MRU)</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] font-black text-slate-500 uppercase mb-1">Nom</label>
                          <input 
                            type="text" 
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-black text-slate-500 uppercase mb-1">Téléphone</label>
                          <input 
                            type="tel" 
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Promotions Code Input */}
                  <div className="bg-[#070A13]/60 rounded-2xl p-4 border border-slate-850 space-y-3">
                    <h3 className="text-xs font-black text-white flex items-center gap-1.5">
                      <Gift className="h-4 w-4 text-emerald-400" /> Appliquer un code promo
                    </h3>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ex: WELCOME20, AID2026"
                        value={couponCode}
                        onChange={e => setCouponCode(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white uppercase focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-[10px] uppercase rounded-xl transition-all cursor-pointer shadow-md"
                      >
                        Valider
                      </button>
                    </div>
                    {appliedCoupon && (
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/5 px-2 py-1 rounded border border-emerald-500/10 block text-center">
                        Code {appliedCoupon.code} appliqué (-{appliedCoupon.discount_type === 'percent' ? `${appliedCoupon.discount_value}%` : `${appliedCoupon.discount_value} MRU`})
                      </span>
                    )}
                    {couponError && (
                      <span className="text-[10px] font-bold text-red-400 block text-center">{couponError}</span>
                    )}
                  </div>

                  {/* Cashback switch */}
                  {user && userCashback > 0 && (
                    <div className="flex items-center justify-between p-3.5 bg-slate-950/40 rounded-2xl border border-slate-850">
                      <div>
                        <h4 className="text-xs font-bold text-white">Utiliser mon solde Cashback</h4>
                        <p className="text-[9px] text-slate-500 font-semibold">{userCashback} MRU disponible</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={useCashback}
                        onChange={(e) => setUseCashback(e.target.checked)}
                        className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                      />
                    </div>
                  )}

                  {/* Payment Method */}
                  <div className="space-y-3">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mode de paiement</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bankily')}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all cursor-pointer ${
                          paymentMethod === 'bankily'
                            ? 'border-emerald-500 bg-emerald-500/5 text-emerald-400 font-bold'
                            : 'border-slate-800 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <CreditCard className="h-5 w-5 mb-1" />
                        <span className="text-xs">Bankily</span>
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cash')}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all cursor-pointer ${
                          paymentMethod === 'cash'
                            ? 'border-emerald-500 bg-emerald-500/5 text-emerald-400 font-bold'
                            : 'border-slate-800 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <ShoppingBag className="h-5 w-5 mb-1" />
                        <span className="text-xs">Espèces</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer Summary */}
            {items.length > 0 && (
              <div className="border-t border-slate-850 p-6 pb-24 bg-slate-950 space-y-4">
                <div className="space-y-2 text-xs font-bold text-slate-400">
                  <div className="flex justify-between">
                    <span>Sous-total</span>
                    <span className="text-white">{cartSubtotal} MRU</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Frais ({district})</span>
                    <span className="text-white">{deliveryFee} MRU</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Réduction</span>
                      <span>-{discount} MRU</span>
                    </div>
                  )}
                  {cashbackUsed > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Cashback déduit</span>
                      <span>-{cashbackUsed} MRU</span>
                    </div>
                  )}
                  <div className="border-t border-slate-800 my-2 pt-2.5 flex justify-between text-sm font-black text-white">
                    <span>Total Net</span>
                    <span className="text-emerald-400 text-base">{finalTotal} MRU</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={isSubmitting}
                  className="w-full bg-emerald-500 text-slate-950 hover:bg-emerald-600 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Traitement...
                    </>
                  ) : (
                    <>
                      {paymentMethod === 'bankily' ? 'Payer avec Bankily' : 'Confirmer la commande'}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* bankily modal */}
      {isBankilyOpen && createdOrder && (
        <BankilyModal
          isOpen={isBankilyOpen}
          onClose={() => setIsBankilyOpen(false)}
          onPaymentSuccess={handleBankilySuccess}
          amount={finalTotal}
        />
      )}
    </>
  );
};
