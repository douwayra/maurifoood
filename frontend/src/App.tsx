import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Loader2, User, HelpCircle, Shield, Truck, ChefHat, LogOut, Bell, MessageSquare, Send, X, Sparkles, CheckCheck } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { ClientHome } from './pages/ClientHome';
import { RestaurantDetail } from './pages/RestaurantDetail';
import { OrderTracking } from './pages/OrderTracking';
import { RestaurantDashboard } from './pages/RestaurantDashboard';
import { DriverDashboard } from './pages/DriverDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { Login } from './pages/Login';
import { LandingPage } from './pages/LandingPage';
import { CartSidebar } from './components/CartSidebar';
import api from './api';
import type { Order, Notification } from './types';

// Composant interne pour gérer la logique principale après chargement des providers
const MainAppContent: React.FC = () => {
  const { user, loginAsRole, logout, loading } = useAuth();
  const { items, clearCart } = useCart();
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [clientView, setClientView] = useState<'home' | 'restaurant' | 'tracking'>('home');
  const [selectedRestoSlug, setSelectedRestoSlug] = useState<string | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<number | string | null>(() => {
    return sessionStorage.getItem('active_tracking_order_id') || null;
  });
  const [switchingRole, setSwitchingRole] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  // Notifications states
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [toasts, setToasts] = useState<Array<{ id: number; title: string; message: string; type: string }>>([]);

  // Chatbot states
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [chatbotMessages, setChatbotMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; time: string }>>([
    { sender: 'bot', text: "Salaam Alaykoum ! 🇲🇷 Je suis l'assistant intelligent de MauriFood. Comment puis-je t'aider aujourd'hui ?", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [chatbotInput, setChatbotInput] = useState('');
  const chatbotEndRef = useRef<HTMLDivElement>(null);

  // Helper pour afficher les Toast Notifications
  const addToast = (title: string, message: string, type: string = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  // Connecter le WebSocket pour les notifications en direct (Client)
  useEffect(() => {
    if (!user || user.role !== 'client') {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    // Charger l'historique des notifications
    api.get('/notifications')
      .then(res => {
        setNotifications(res.data);
        setUnreadCount(res.data.filter((n: Notification) => !n.read).length);
      })
      .catch(err => console.error('Erreur notifications initiales :', err));

    const ws = new WebSocket('ws://127.0.0.1:3000');

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'subscribe',
        channel: `user.${user.id}`
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.event === 'notification_received') {
          const newNotif: Notification = data.data;
          setNotifications(prev => [newNotif, ...prev]);
          setUnreadCount(prev => prev + 1);
          addToast(newNotif.title, newNotif.message, newNotif.type);
        }
      } catch (err) {
        console.error('Erreur traitement notification WS :', err);
      }
    };

    return () => {
      ws.close();
    };
  }, [user]);

  // Défilement automatique du Chatbot
  useEffect(() => {
    chatbotEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatbotMessages, isChatbotOpen]);

  const handleSwitchRole = async (role: 'client' | 'restaurant_owner' | 'driver' | 'admin') => {
    setSwitchingRole(true);
    try {
      clearCart();
      setIsCartOpen(false);
      
      // Réinitialiser les états client
      setClientView('home');
      setSelectedRestoSlug(null);
      
      if (role !== 'client') {
        sessionStorage.removeItem('active_tracking_order_id');
        setTrackingOrderId(null);
      } else {
        const saved = sessionStorage.getItem('active_tracking_order_id');
        setTrackingOrderId(saved || null);
        if (saved) {
          setClientView('tracking');
        }
      }

      await loginAsRole(role);
    } catch (err) {
      console.error('Erreur lors du switch de rôle démo :', err);
    } finally {
      setSwitchingRole(false);
    }
  };

  const handleSelectRestaurant = (slug: string) => {
    setSelectedRestoSlug(slug);
    setClientView('restaurant');
  };

  const handleOrderCreated = (order: Order) => {
    sessionStorage.setItem('active_tracking_order_id', order.id.toString());
    setTrackingOrderId(order.id);
    setClientView('tracking');
  };

  const markAllNotificationsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const markNotificationRead = async (id: number) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  // Logique du Chatbot IA
  const handleSendChatbotMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatbotInput.trim()) return;

    const userText = chatbotInput;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatbotMessages(prev => [...prev, { sender: 'user', text: userText, time }]);
    setChatbotInput('');

    // Simulation de l'IA (Hassaniya et Français)
    setTimeout(() => {
      let botResponse = "Je n'ai pas bien compris, mais je suis là pour t'aider. Tu peux me demander nos coupons de réduction, des idées de repas ou comment payer avec Bankily ! 🇲🇷";
      const cleanText = userText.toLowerCase();

      if (cleanText.includes('coupon') || cleanText.includes('promo') || cleanText.includes('reduction')) {
        botResponse = "Nous avons des super codes promo ! Essaye **WELCOME20** pour 20 MRU offerts dès 100 MRU d'achat, ou **AID2026** pour 15% de réduction ! 🎁";
      } else if (cleanText.includes('bankily') || cleanText.includes('payer') || cleanText.includes('bpm')) {
        botResponse = "Le paiement Bankily est instantané. Saisis ton numéro de téléphone (+222) lors du paiement, valide avec ton PIN secret dans la fenêtre de démo et le tour est joué ! 💳";
      } else if (cleanText.includes('thieb') || cleanText.includes('poisson') || cleanText.includes('manger')) {
        botResponse = "Ah, un bon Thieboudienne Riz Rouge ! Je te conseille de commander chez **Tfeila Gastronomie**. C'est le meilleur de Tevragh Zeina ! 🐟🍛";
      } else if (cleanText.includes('chameau') || cleanText.includes('viande') || cleanText.includes('couscous')) {
        botResponse = "Pour le Couscous au Chameau ou des grillades bien tendres, fonce voir la carte de **Tfeila Gastronomie** ou **La Khaïma Dorée** ! 🐫🔥";
      } else if (cleanText.includes('livraison') || cleanText.includes('temps') || cleanText.includes('suivi')) {
        botResponse = "Nos motards livrent en moyenne en 20 à 30 minutes. Tu peux suivre le livreur en direct sur la carte interactive après avoir validé ta commande ! 🏍️";
      } else if (cleanText.includes('salam') || cleanText.includes('hello') || cleanText.includes('bonjour')) {
        botResponse = "Salam ! Comment vas-tu ? Quel plat traditionnel mauritanien te ferait plaisir aujourd'hui ? 🇲🇷";
      }

      setChatbotMessages(prev => [...prev, {
        sender: 'bot',
        text: botResponse,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1000);
  };

  const totalCartItems = items.reduce((sum, item) => sum + item.quantity, 0);

  if (loading || switchingRole) {
    return (
      <div className="min-h-screen bg-[#070A13] flex flex-col items-center justify-center p-6 text-slate-400">
        <Loader2 className="animate-spin h-14 w-14 text-emerald-400 mb-4" />
        <h3 className="font-extrabold text-white text-base">
          {switchingRole ? 'Initialisation du rôle...' : 'MauriFood s\'initialise...'}
        </h3>
        <p className="text-xs text-slate-500 mt-1">Chargement de la base de données démo</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070a13] text-slate-100 flex flex-col justify-between selection:bg-emerald-500/25 selection:text-emerald-400">
      
      {/* 1. Header (Affiche uniquement pour le mode client connecté, ou le mode login déconnecté) */}
      {((user && user.role === 'client') || (!user && showLogin)) && (
        <header className="bg-[#090D16]/80 backdrop-blur-xl border-b border-slate-800/60 px-6 py-4 flex items-center justify-between sticky top-0 z-40 shadow-lg">
          <div 
            onClick={() => { 
              if (user) {
                setClientView('home'); 
                setSelectedRestoSlug(null); 
              } else {
                setShowLogin(false);
              }
            }} 
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="bg-emerald-500/10 text-emerald-400 p-2 rounded-2xl font-black text-lg group-hover:scale-105 transition-transform border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              🇲🇷
            </div>
            <div>
              <h1 className="font-black text-lg text-white tracking-tight leading-none group-hover:text-emerald-400 transition-colors">MauriFood</h1>
              <span className="text-[9px] font-extrabold text-amber-400 uppercase tracking-widest leading-none block mt-1">Startup Pitch</span>
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            {user && (
              <span className="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-200 bg-slate-850 border border-slate-800 px-3.5 py-2 rounded-2xl">
                <User size={14} className="text-emerald-400" />
                {user.name}
              </span>
            )}

            {/* Cloche de Notifications */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className={`p-3 rounded-2xl border transition-all relative ${
                    isNotifOpen 
                      ? 'bg-slate-800 border-slate-700 text-white' 
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black flex items-center justify-center rounded-full animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Dropdown de notifications */}
                {isNotifOpen && (
                  <div className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 animate-slideIn">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-2.5">
                      <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Bell size={14} className="text-emerald-400" /> Notifications
                      </h4>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllNotificationsRead}
                          className="text-[10px] font-extrabold text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5"
                        >
                          <CheckCheck size={12} /> Tout lire
                        </button>
                      )}
                    </div>

                    <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-[11px] text-slate-500 text-center py-4">Aucune notification pour le moment.</p>
                      ) : (
                        notifications.map(notif => (
                          <div
                            key={notif.id}
                            onClick={() => !notif.read && markNotificationRead(notif.id)}
                            className={`p-2.5 rounded-xl border transition-colors cursor-pointer text-left ${
                              notif.read
                                ? 'bg-slate-950/40 border-transparent text-slate-400'
                                : 'bg-slate-800/40 border-emerald-500/20 text-slate-200 hover:bg-slate-850'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-1">
                              <span className="text-xs font-extrabold text-white leading-tight block">
                                {notif.title}
                              </span>
                              {!notif.read && (
                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0"></span>
                              )}
                            </div>
                            <p className="text-[10px] mt-0.5 leading-snug">{notif.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Panier bouton */}
            {clientView !== 'tracking' && user && (
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative bg-emerald-500 hover:bg-emerald-600 text-slate-950 p-3 rounded-2xl shadow-md transition-all hover:scale-105 flex items-center gap-2 border border-emerald-400/20"
              >
                <ShoppingBag size={18} className="font-extrabold" />
                {totalCartItems > 0 && (
                  <span className="bg-slate-950 text-emerald-400 font-extrabold text-xs px-2 py-0.5 rounded-full">
                    {totalCartItems}
                  </span>
                )}
              </button>
            )}

            {/* Logout button */}
            {user && (
              <button 
                onClick={logout}
                className="p-3 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-red-400 border border-slate-800 rounded-2xl transition-colors cursor-pointer"
                title="Déconnexion"
              >
                <LogOut size={18} />
              </button>
            )}
            {!user && (
              <button 
                onClick={() => setShowLogin(false)}
                className="text-xs font-bold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 px-4 py-2.5 rounded-2xl transition-all cursor-pointer hover:text-white"
              >
                Retour
              </button>
            )}
          </div>
        </header>
      )}

      {/* 2. Main Page Render based on Authenticated Role */}
      <main className="flex-1">
        {user ? (
          <>
            {user.role === 'client' && (
              <>
                {clientView === 'home' && (
                  <ClientHome onSelectRestaurant={handleSelectRestaurant} />
                )}
                {clientView === 'restaurant' && selectedRestoSlug && (
                  <RestaurantDetail 
                    slug={selectedRestoSlug} 
                    onBackToHome={() => { setClientView('home'); setSelectedRestoSlug(null); }} 
                  />
                )}
                {clientView === 'tracking' && trackingOrderId && (
                  <OrderTracking 
                    orderId={trackingOrderId} 
                    onBackToHome={() => { setClientView('home'); }} 
                    onStatusUpdate={(status) => {
                      if (status === 'delivered') {
                        sessionStorage.removeItem('active_tracking_order_id');
                        setTrackingOrderId(null);
                      }
                    }}
                  />
                )}
              </>
            )}

            {user.role === 'restaurant_owner' && (
              <RestaurantDashboard />
            )}

            {user.role === 'driver' && (
              <DriverDashboard />
            )}

            {user.role === 'admin' && (
              <AdminDashboard />
            )}
          </>
        ) : (
          showLogin ? (
            <Login />
          ) : (
            <LandingPage onGetStarted={() => setShowLogin(true)} />
          )
        )}
      </main>

      {/* 3. Sliding Cart Drawer (uniquement en mode client) */}
      {user?.role === 'client' && (
        <CartSidebar 
          isOpen={isCartOpen} 
          onClose={() => setIsCartOpen(false)} 
          onOrderCreated={handleOrderCreated}
        />
      )}

      {/* 4. PERSISTENT DEMO BAR (Investor view switcher) */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#090D16] text-white py-3 px-4 border-t border-slate-800/80 demo-bar-shadow">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
              Console Investisseur MauriFood
            </span>
          </div>

          {/* Buttons switcher */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-2xl border border-slate-800/60 w-full sm:w-auto overflow-x-auto">
            <button
              onClick={() => handleSwitchRole('client')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                user?.role === 'client'
                  ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User size={13} /> Client
            </button>
            
            <button
              onClick={() => handleSwitchRole('restaurant_owner')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                user?.role === 'restaurant_owner'
                  ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ChefHat size={13} /> Resto
            </button>

            <button
              onClick={() => handleSwitchRole('driver')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                user?.role === 'driver'
                  ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Truck size={13} /> Livreur
            </button>

            <button
              onClick={() => handleSwitchRole('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                user?.role === 'admin'
                  ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield size={13} /> Admin
            </button>

            {user && (
              <button
                onClick={logout}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-950/20 transition-all shrink-0 ml-2 border border-red-900/30"
              >
                <LogOut size={13} /> Quitter
              </button>
            )}
          </div>

          {/* Quick instructions indicator */}
          <div className="hidden md:flex items-center gap-1.5 text-[9px] text-slate-400 font-bold">
            <HelpCircle size={12} className="text-amber-400" />
            <span>Workflow E2E en direct. Basculez d'un rôle à l'autre en 1 clic.</span>
          </div>
        </div>
      </div>

      {/* Widget flottant de suivi de commande en cours */}
      {user?.role === 'client' && trackingOrderId && clientView !== 'tracking' && (
        <div className="fixed bottom-20 right-4 z-40 bg-slate-900/90 backdrop-blur-md border border-emerald-500/20 rounded-2xl p-4 shadow-2xl max-w-xs animate-slideIn">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg animate-bounce border border-emerald-500/20">
              🏍️
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-black text-white">Commande active</h4>
              <p className="text-[10px] text-slate-400 truncate">Livreur en approche</p>
            </div>
            <button 
              onClick={() => {
                setClientView('tracking');
              }}
              className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-[10px] uppercase rounded-xl transition-all cursor-pointer shadow-md"
            >
              Suivre
            </button>
          </div>
        </div>
      )}

      {/* 5. SLIDING TOAST NOTIFICATIONS LIST */}
      <div className="fixed top-20 right-4 z-50 space-y-2 pointer-events-none max-w-sm w-full px-4">
        {toasts.map(t => (
          <div
            key={t.id}
            className="pointer-events-auto bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-2xl flex gap-3 animate-slideIn border-l-4 border-l-emerald-500"
          >
            <div className="text-lg">
              {t.type === 'promo' ? '🎁' : t.type === 'chat' ? '💬' : '🔔'}
            </div>
            <div className="flex-1">
              <h5 className="text-xs font-bold text-white leading-tight">{t.title}</h5>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{t.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 6. CHATBOT IA FLOATING DRAWERS */}
      {user?.role === 'client' && (
        <div className="fixed bottom-20 right-4 z-40 flex flex-col items-end">
          {isChatbotOpen && (
            <div className="w-80 h-96 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col mb-4 overflow-hidden animate-slideIn">
              {/* Head */}
              <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-sm border border-emerald-500/20">
                    <Sparkles size={14} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">MauriFood IA</h4>
                    <span className="text-[8px] font-extrabold uppercase text-emerald-400 tracking-wider">Assistant local</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsChatbotOpen(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Chat messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/40">
                {chatbotMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col max-w-[85%] ${
                      msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                    }`}
                  >
                    <div
                      className={`p-3 rounded-2xl text-[11px] leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-emerald-500 text-slate-950 rounded-tr-none font-semibold'
                          : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/30'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[8px] text-slate-500 mt-1">{msg.time}</span>
                  </div>
                ))}
                <div ref={chatbotEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendChatbotMessage} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
                <input
                  type="text"
                  value={chatbotInput}
                  onChange={(e) => setChatbotInput(e.target.value)}
                  placeholder="Pose une question (Bankily, Thieb...)"
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                />
                <button
                  type="submit"
                  className="p-2 bg-emerald-500 text-slate-950 rounded-xl hover:bg-emerald-600 transition-all shadow-md shrink-0 cursor-pointer"
                >
                  <Send size={14} />
                </button>
              </form>
            </div>
          )}

          {/* Toggle button */}
          {!isChatbotOpen && (
            <button
              onClick={() => setIsChatbotOpen(true)}
              className="w-12 h-12 bg-slate-900 hover:bg-slate-800 border border-emerald-500/20 text-emerald-400 rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 cursor-pointer"
              title="Assistant IA MauriFood"
            >
              <MessageSquare size={20} />
            </button>
          )}
        </div>
      )}

    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainAppContent />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
