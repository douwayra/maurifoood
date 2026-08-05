import React, { useState, useEffect } from 'react';
import { ShoppingBag, CheckCircle, Flame, ToggleLeft, ToggleRight, Loader2, DollarSign, Bell, Clock } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import type { Order, MenuItem, Restaurant } from '../types';

export const RestaurantDashboard: React.FC = () => {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'menu'>('orders');
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [newOrderNotification, setNewOrderNotification] = useState(false);

  // Charger le restaurant de l'utilisateur connecté
  const loadRestaurantData = async () => {
    try {
      // 1. Charger tous les restaurants pour trouver celui de l'owner connecté
      const restoRes = await api.get('/restaurants');
      const myResto = restoRes.data.find((r: Restaurant) => r.user_id === user?.id);
      
      if (myResto) {
        setRestaurant(myResto);
        
        // 2. Charger le menu de ce restaurant
        const menuRes = await api.get(`/restaurants/${myResto.slug}/menu`);
        setMenuItems(menuRes.data.menu_items || []);
        
        // 3. Charger les commandes du restaurant
        const ordersRes = await api.get('/restaurant/orders');
        setOrders(ordersRes.data);
      }
    } catch (err) {
      console.error('Erreur chargement dashboard restaurant:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadRestaurantData();
    }
  }, [user]);

  // Écouter les nouvelles commandes via WebSocket
  useEffect(() => {
    if (!restaurant) return;

    const ws = new WebSocket('ws://127.0.0.1:3000');

    ws.onopen = () => {
      console.log(`[WS Restaurant] Subscribing to restaurant.${restaurant.id}`);
      ws.send(JSON.stringify({
        action: 'subscribe',
        channel: `restaurant.${restaurant.id}`
      }));
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.event === 'order_placed') {
          console.log('[WS Restaurant] New order received!', payload.data.order);
          // Ajouter la commande en tête de liste
          setOrders((prevOrders) => [payload.data.order, ...prevOrders]);
          
          // Déclencher un son ou une notification visuelle
          setNewOrderNotification(true);
          // Effacer la notification après 5 secondes
          setTimeout(() => setNewOrderNotification(false), 5000);
        }
      } catch (err) {
        console.error('[WS Restaurant] Error reading message:', err);
      }
    };

    return () => {
      ws.close();
    };
  }, [restaurant]);

  // Actions sur les commandes
  const handleAcceptOrder = async (orderId: number) => {
    setActionLoadingId(orderId);
    try {
      await api.post(`/orders/${orderId}/accept`);
      // Mettre à jour l'état local de la commande
      setOrders((prev) => 
        prev.map((o) => (o.id === orderId ? { ...o, status: 'preparing' } : o))
      );
    } catch (err) {
      alert('Erreur lors de l\'acceptation de la commande.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReadyOrder = async (orderId: number) => {
    setActionLoadingId(orderId);
    try {
      await api.post(`/orders/${orderId}/ready`);
      // Mettre à jour l'état local de la commande (dans notre simulation, elle est prête à être récupérée)
      // On la marque prête visuellement
      alert('La commande a été marquée prête. Les livreurs à proximité ont été notifiés.');
    } catch (err) {
      alert('Erreur lors de la mise à disposition de la commande.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Toggle de la disponibilité d'un plat
  const handleToggleAvailability = async (itemId: number) => {
    try {
      const res = await api.patch(`/menu-items/${itemId}/availability`);
      const updatedItem = res.data.menu_item;
      setMenuItems((prev) => 
        prev.map((item) => (item.id === itemId ? { ...item, available: updatedItem.available } : item))
      );
    } catch (err) {
      alert('Erreur lors de la modification de la disponibilité.');
    }
  };

  // Calculs financiers
  const totalEarnings = orders
    .filter((o) => o.status === 'delivered' && o.payment_status === 'paid')
    .reduce((sum, o) => sum + o.subtotal, 0);

  const pendingOrdersCount = orders.filter((o) => ['received', 'preparing'].includes(o.status)).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-mauri-sand flex flex-col items-center justify-center p-6 text-slate-400">
        <Loader2 className="animate-spin h-12 w-12 text-mauri-green mb-4" />
        <p className="font-semibold text-sm">Chargement de votre restaurant...</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-mauri-sand flex flex-col items-center justify-center p-6 text-center text-slate-500">
        <ShoppingBag size={48} className="mx-auto text-slate-300 mb-4" />
        <h2 className="text-xl font-bold text-slate-800">Aucun restaurant assigné</h2>
        <p className="text-xs text-slate-400 mt-2 max-w-xs">
          Votre compte n'est lié à aucun restaurant partenaire. Veuillez contacter l'administrateur.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Banner / Header */}
      <div className="bg-mauri-dark text-white py-10 px-6 relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-r from-mauri-green/30 to-transparent"></div>
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <span className="text-mauri-gold font-extrabold text-xs uppercase tracking-wider">Portail Restaurateur</span>
            <h1 className="text-2xl md:text-3xl font-extrabold mt-1">{restaurant.name}</h1>
            <p className="text-slate-400 text-xs mt-1">{restaurant.description}</p>
          </div>

          <div className="flex gap-4">
            <div className="bg-slate-800/80 border border-slate-700 px-4 py-3 rounded-2xl flex items-center gap-3">
              <div className="p-2 bg-mauri-green/20 text-mauri-green rounded-xl">
                <DollarSign size={20} />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">Chiffre d'Affaires</div>
                <div className="text-lg font-bold text-white">{totalEarnings} MRU</div>
              </div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 px-4 py-3 rounded-2xl flex items-center gap-3">
              <div className="p-2 bg-mauri-gold/20 text-mauri-gold rounded-xl">
                <ShoppingBag size={20} />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">En cours</div>
                <div className="text-lg font-bold text-white">{pendingOrdersCount} commandes</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* WebSocket Real-time Banner Alert */}
      {newOrderNotification && (
        <div className="bg-mauri-gold text-mauri-dark px-6 py-3 font-extrabold text-sm flex items-center justify-center gap-2 animate-bounce shadow-md">
          <Bell className="animate-swing h-5 w-5" />
          <span>Nouvelle commande reçue en direct !</span>
        </div>
      )}

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-4 mt-6">
        <div className="flex gap-2 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all ${
              activeTab === 'orders'
                ? 'bg-mauri-green text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Commandes du Jour ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('menu')}
            className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all ${
              activeTab === 'menu'
                ? 'bg-mauri-green text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Gérer la Carte (Plats)
          </button>
        </div>

        {/* Tab 1: Orders list */}
        {activeTab === 'orders' && (
          <div className="mt-6 space-y-6">
            {orders.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-400">
                <ShoppingBag size={48} className="mx-auto opacity-30 text-mauri-green mb-3" />
                <h3 className="font-bold text-base text-slate-700">Aucune commande aujourd'hui</h3>
                <p className="text-xs max-w-xs mx-auto mt-1">
                  Les commandes de vos clients apparaîtront ici en temps réel sans rafraîchir.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className={`bg-white rounded-3xl p-5 border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all ${
                      order.status === 'received' ? 'border-l-4 border-l-mauri-gold bg-amber-50/10' : ''
                    }`}
                  >
                    {/* Customer & Items Info */}
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="font-extrabold text-slate-800 text-sm">{order.order_number}</span>
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                          order.status === 'received' 
                            ? 'bg-amber-100 text-amber-800' 
                            : order.status === 'preparing'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {order.status === 'received' ? 'Reçue' : order.status === 'preparing' ? 'En Cuisine' : order.status === 'delivering' ? 'En Livraison' : 'Livrée'}
                        </span>
                        
                        <span className="text-slate-400 text-xs flex items-center gap-1">
                          <Clock size={12} />
                          {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs text-slate-500 font-bold">
                          Client : <span className="text-slate-800">{order.customer_name}</span> ({order.customer_phone}) - {order.district}
                        </div>
                        <div className="text-xs font-medium text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 inline-block w-full">
                          {order.items?.map((item) => `${item.quantity}x ${item.name}`).join(', ')}
                        </div>
                      </div>
                    </div>

                    {/* Pricing & Control Actions */}
                    <div className="flex items-center justify-between md:justify-end gap-6 shrink-0 border-t md:border-t-0 pt-4 md:pt-0">
                      <div className="text-left md:text-right">
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Montant (Plats)</div>
                        <div className="text-base font-extrabold text-mauri-green">{order.subtotal} MRU</div>
                      </div>

                      <div className="flex gap-2">
                        {order.status === 'received' && (
                          <button
                            onClick={() => handleAcceptOrder(order.id)}
                            disabled={actionLoadingId === order.id}
                            className="bg-mauri-green text-white hover:bg-mauri-green-dark text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                          >
                            {actionLoadingId === order.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Flame size={14} />
                            )}
                            Accepter
                          </button>
                        )}

                        {order.status === 'preparing' && (
                          <button
                            onClick={() => handleReadyOrder(order.id)}
                            disabled={actionLoadingId === order.id}
                            className="bg-mauri-gold text-mauri-dark hover:bg-mauri-gold/80 text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                          >
                            {actionLoadingId === order.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <CheckCircle size={14} />
                            )}
                            Prêt (Appeler Livreur)
                          </button>
                        )}
                        
                        {['delivering', 'delivered'].includes(order.status) && (
                          <span className="text-xs font-bold text-slate-400 border border-slate-200 px-4 py-2.5 rounded-xl bg-slate-50">
                            {order.status === 'delivering' ? 'En Route' : 'Clôturée'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Menu manager */}
        {activeTab === 'menu' && (
          <div className="mt-6 space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-4 pl-1">Gestion de la disponibilité</h3>
              
              <div className="divide-y divide-slate-100">
                {menuItems.map((item) => (
                  <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm">{item.name}</h4>
                        <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">{item.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <span className="font-bold text-slate-800 text-sm">{item.price} MRU</span>
                      <button
                        onClick={() => handleToggleAvailability(item.id)}
                        className="text-slate-600 hover:text-mauri-green transition-colors"
                      >
                        {item.available ? (
                          <div className="flex items-center gap-1.5 text-mauri-green">
                            <span className="text-xs font-bold">Disponible</span>
                            <ToggleRight size={32} className="fill-mauri-green" />
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <span className="text-xs font-bold">En Rupture</span>
                            <ToggleLeft size={32} />
                          </div>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
