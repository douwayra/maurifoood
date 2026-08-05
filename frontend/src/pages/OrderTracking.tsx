import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ShieldCheck, Phone, Navigation, Compass, AlertCircle, MessageSquare, Send, Loader2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import api from '../api';
import type { Order, ChatMessage } from '../types';

interface OrderTrackingProps {
  orderId: number | string;
  onBackToHome: () => void;
  onStatusUpdate?: (status: string) => void;
}

const restaurantIcon = L.divIcon({
  html: `
    <div class="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500 text-slate-950 border-2 border-slate-900 shadow-lg font-black">
      🍳
    </div>
  `,
  className: 'custom-leaflet-icon',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const clientIcon = L.divIcon({
  html: `
    <div class="flex items-center justify-center w-8 h-8 rounded-full bg-amber-400 text-slate-950 border-2 border-slate-900 shadow-lg font-black">
      🏠
    </div>
  `,
  className: 'custom-leaflet-icon',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const driverIcon = L.divIcon({
  html: `
    <div class="map-pulse-marker flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500 text-slate-950 border-2 border-amber-400 shadow-xl font-black">
      🏍️
    </div>
  `,
  className: 'custom-leaflet-icon',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

export const OrderTracking: React.FC<OrderTrackingProps> = ({ orderId, onBackToHome, onStatusUpdate }) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [driverLoc, setDriverLoc] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Chat variables
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Charger les données de la commande
  const fetchOrderData = async () => {
    try {
      const res = await api.get(`/orders/${orderId}/track`);
      const orderData = res.data.order;
      setOrder(orderData);
      
      if (orderData && onStatusUpdate) {
        onStatusUpdate(orderData.status);
      }

      if (res.data.driver_location) {
        setDriverLoc({
          latitude: parseFloat(res.data.driver_location.latitude),
          longitude: parseFloat(res.data.driver_location.longitude)
        });
      }
    } catch (err) {
      console.error('Erreur suivi commande :', err);
      setError('Impossible de charger les données de cette commande.');
    } finally {
      setLoading(false);
    }
  };

  // Charger les messages du chat
  const fetchChat = async () => {
    if (!order) return;
    try {
      const res = await api.get(`/orders/${order.id}/chat`);
      setMessages(res.data);
    } catch (err) {
      console.error('Erreur chat :', err);
    }
  };

  useEffect(() => {
    fetchOrderData();
  }, [orderId]);

  useEffect(() => {
    if (order) {
      fetchChat();
    }
  }, [order?.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatOpen]);

  // Connecter le WebSocket
  useEffect(() => {
    if (!order) return;

    const ws = new WebSocket('ws://127.0.0.1:3000');

    ws.onopen = () => {
      console.log('[WS Tracking] Subscribed to order', order.order_number);
      ws.send(JSON.stringify({
        type: 'subscribe',
        channel: `orders.${order.order_number}`
      }));
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);

        if (payload.event === 'order_status_updated') {
          if (onStatusUpdate) {
            onStatusUpdate(payload.data.status);
          }
          setOrder((prevOrder) => {
            if (!prevOrder) return null;
            return {
              ...prevOrder,
              status: payload.data.status,
              driver: payload.data.driver_name ? {
                id: prevOrder.driver_id || 0,
                name: payload.data.driver_name,
                phone: payload.data.driver_phone,
                email: '',
                role: 'driver'
              } : prevOrder.driver
            };
          });
          fetchOrderData();
        } else if (payload.event === 'driver_location_updated') {
          setDriverLoc({
            latitude: parseFloat(payload.data.latitude),
            longitude: parseFloat(payload.data.longitude)
          });
        } else if (payload.event === 'payment_success') {
          setOrder((prevOrder) => {
            if (!prevOrder) return null;
            return {
              ...prevOrder,
              payment_status: 'paid'
            };
          });
        } else if (payload.event === 'new_chat_message') {
          const newMsg: ChatMessage = payload.data;
          setMessages(prev => {
            // Éviter les doublons
            if (prev.find(m => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
        }
      } catch (err) {
        console.error('[WS Tracking] Parsing error:', err);
      }
    };

    return () => {
      ws.close();
    };
  }, [order?.order_number]);

  const sendChatMessage = async (text: string) => {
    if (!order || !text.trim()) return;
    try {
      const res = await api.post(`/orders/${order.id}/chat`, { message: text });
      setMessages(prev => [...prev, res.data]);
      setChatInput('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    sendChatMessage(chatInput);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070a13] flex flex-col items-center justify-center p-6 text-slate-400">
        <Loader2 className="animate-spin h-10 w-10 text-emerald-400 mb-4" />
        <p className="font-semibold text-xs text-slate-350">Chargement des informations de suivi...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#070a13] flex flex-col items-center justify-center p-6 text-center text-slate-500">
        <AlertCircle size={40} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-lg font-bold text-white">{error || 'Commande non trouvée'}</h2>
        <button onClick={onBackToHome} className="mt-6 bg-emerald-500 text-slate-950 px-6 py-2.5 rounded-full font-bold text-xs cursor-pointer">
          Retour à l'accueil
        </button>
      </div>
    );
  }

  const restaurantCoords: [number, number] = [
    order.restaurant?.latitude !== undefined ? order.restaurant.latitude : 18.0900,
    order.restaurant?.longitude !== undefined ? order.restaurant.longitude : -15.9800
  ];

  const clientCoords: [number, number] = [
    order.latitude !== null && order.latitude !== undefined ? order.latitude : 18.0940,
    order.longitude !== null && order.longitude !== undefined ? order.longitude : -15.9680
  ];

  const driverCoords: [number, number] = driverLoc 
    ? [driverLoc.latitude, driverLoc.longitude] 
    : restaurantCoords;

  const statuses = [
    { key: 'received', label: 'Reçue', desc: 'Commande enregistrée par le restaurant' },
    { key: 'preparing', label: 'En cuisine', desc: 'Le chef prépare votre plat traditionnel' },
    { key: 'delivering', label: 'En livraison', desc: 'Votre livreur est en route sur sa moto' },
    { key: 'delivered', label: 'Livrée', desc: 'Bon appétit ! Commande reçue' },
  ];

  const currentIndex = statuses.findIndex((s) => s.key === order.status);

  // Messages prédéfinis rapides
  const QUICK_MESSAGES = ["Je suis devant ! 🚪", "Merci beaucoup ! 👍", "Est-ce chaud ? 🔥", "J'arrive ! 🏍️"];

  return (
    <div className="min-h-screen pb-28 bg-[#070a13]">
      
      {/* Upper Navigation Bar */}
      <div className="bg-[#090D16]/80 border-b border-slate-800/60 px-6 py-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md">
        <button onClick={onBackToHome} className="flex items-center gap-2 text-slate-400 hover:text-white font-bold text-xs cursor-pointer">
          <ChevronLeft size={16} /> Retour
        </button>
        <span className="font-extrabold text-white text-xs">Suivi : {order.order_number}</span>
        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
          order.payment_status === 'paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' : 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
        }`}>
          {order.payment_status === 'paid' ? 'Payé' : 'Cash'}
        </span>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column - Status & Map */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Timeline Status */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
            <h2 className="text-xs font-black text-white uppercase tracking-wider">État d'acheminement</h2>
            
            <div className="grid grid-cols-4 relative pt-4">
              <div className="absolute top-7 left-[12.5%] right-[12.5%] h-1 bg-slate-800 -translate-y-1/2 z-0"></div>
              <div 
                className="absolute top-7 left-[12.5%] h-1 bg-emerald-500 -translate-y-1/2 transition-all duration-500 z-0 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                style={{ width: `${currentIndex === 0 ? 0 : currentIndex === 1 ? 33.3 : currentIndex === 2 ? 66.6 : 75}%` }}
              ></div>

              {statuses.map((s, index) => {
                const isActive = index <= currentIndex;
                const isCurrent = index === currentIndex;

                return (
                  <div key={s.key} className="flex flex-col items-center text-center z-10 relative">
                    <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all ${
                      isCurrent 
                        ? 'bg-slate-950 border-emerald-500 ring-4 ring-emerald-500/20' 
                        : isActive 
                        ? 'bg-emerald-500 border-emerald-500' 
                        : 'bg-slate-950 border-slate-800'
                    }`}>
                      {isActive && !isCurrent ? (
                        <div className="w-1.5 h-1.5 bg-slate-950 rounded-full" />
                      ) : (
                        <div className={`w-2 h-2 rounded-full ${isCurrent ? 'bg-emerald-400 animate-ping' : 'bg-slate-700'}`} />
                      )}
                    </div>
                    <span className={`text-[9px] font-black uppercase tracking-wider mt-2.5 transition-colors ${isActive ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-950/60 border border-slate-850 rounded-2xl p-4 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                <Navigation size={16} className="animate-pulse" />
              </div>
              <div>
                <h4 className="font-extrabold text-white text-xs">
                  {statuses[currentIndex]?.label}
                </h4>
                <p className="text-slate-400 text-[10px] mt-0.5 leading-snug">
                  {statuses[currentIndex]?.desc}
                </p>
              </div>
            </div>
          </div>

          {/* Leaflet Live Map with dark tiles filter */}
          <div className="bg-slate-900 rounded-3xl p-4 border border-slate-800 shadow-xl h-[320px] md:h-[400px] relative overflow-hidden">
            <MapContainer center={restaurantCoords} zoom={14} scrollWheelZoom={false}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              <Marker position={restaurantCoords} icon={restaurantIcon}>
                <Popup><span className="text-xs font-bold text-slate-800">🍳 Restaurant</span></Popup>
              </Marker>

              <Marker position={clientCoords} icon={clientIcon}>
                <Popup><span className="text-xs font-bold text-slate-800">🏠 Maison client</span></Popup>
              </Marker>

              <Polyline positions={[restaurantCoords, clientCoords]} color="#10B981" dashArray="6, 8" weight={3} />

              {(order.status === 'preparing' || order.status === 'delivering') && (
                <Marker position={driverCoords} icon={driverIcon}>
                  <Popup><span className="text-xs font-bold text-slate-800">🏍️ Livreur en direct</span></Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
        </div>

        {/* Right column - Driver, Receipt, and Messenger Chat */}
        <div className="space-y-6">
          
          {/* Driver Card & Chat link */}
          {order.driver ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
              <h3 className="text-[10px] text-slate-500 font-black uppercase tracking-wider">Livreur assigné</h3>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg border border-emerald-500/20 font-black">
                    🏍️
                  </div>
                  <div>
                    <h4 className="font-extrabold text-white text-xs">{order.driver.name}</h4>
                    <p className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                      <ShieldCheck size={11} /> Partenaire Agréé
                    </p>
                  </div>
                </div>
                
                {/* Phone contact */}
                <a href={`tel:${order.driver.phone}`} className="p-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors">
                  <Phone size={14} />
                </a>
              </div>

              {/* Chat room button */}
              <button
                onClick={() => setChatOpen(!chatOpen)}
                className={`w-full py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  chatOpen 
                    ? 'bg-slate-950 border border-slate-800 text-white' 
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-600 shadow-md'
                }`}
              >
                <MessageSquare size={14} /> 
                {chatOpen ? 'Fermer le Chat' : `Ouvrir le Chat (${messages.length})`}
              </button>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center py-8 space-y-3 shadow-xl">
              <Compass size={32} className="mx-auto text-emerald-400 animate-spin" />
              <h4 className="font-bold text-white text-xs">Recherche du livreur...</h4>
              <p className="text-slate-500 text-[10px] max-w-[200px] mx-auto leading-relaxed">
                Le restaurant valide la commande. Un motard va prendre en charge la livraison.
              </p>
            </div>
          )}

          {/* RETRACTABLE MESSENGER CHAT ROOM */}
          {chatOpen && order.driver && (
            <div className="bg-slate-900 border border-slate-850 rounded-3xl p-4 h-80 flex flex-col justify-between shadow-2xl animate-slideIn">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2 mb-2">
                <span className="text-[10px] text-slate-400 font-bold">Chat avec {order.driver.name}</span>
              </div>

              {/* Message Log */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 bg-slate-950/40 rounded-xl p-2">
                {messages.length === 0 ? (
                  <p className="text-[9px] text-slate-500 text-center py-6">Aucun message. Dites bonjour !</p>
                ) : (
                  messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col max-w-[85%] ${
                        m.sender_id === order.driver_id ? 'mr-auto items-start' : 'ml-auto items-end'
                      }`}
                    >
                      <div
                        className={`px-3 py-2 rounded-xl text-[10px] leading-normal ${
                          m.sender_id === order.driver_id
                            ? 'bg-slate-800 text-white rounded-tl-none border border-slate-700/30'
                            : 'bg-emerald-500 text-slate-950 rounded-tr-none font-bold'
                        }`}
                      >
                        {m.message}
                      </div>
                    </div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Quick messages selector */}
              <div className="flex gap-1 overflow-x-auto py-2 no-scrollbar">
                {QUICK_MESSAGES.map((qm, i) => (
                  <button
                    key={i}
                    onClick={() => sendChatMessage(qm)}
                    className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg text-[9px] text-slate-350 font-bold shrink-0 cursor-pointer transition-colors"
                  >
                    {qm}
                  </button>
                ))}
              </div>

              {/* Message Input */}
              <form onSubmit={handleSend} className="flex gap-1.5 border-t border-slate-800 pt-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Tapez un message..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[10px] text-white focus:outline-none focus:border-emerald-500/50"
                />
                <button type="submit" className="p-1.5 bg-emerald-500 text-slate-950 rounded-lg hover:bg-emerald-600 cursor-pointer">
                  <Send size={12} />
                </button>
              </form>
            </div>
          )}

          {/* Receipt Info */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
            <h3 className="text-[10px] text-slate-500 font-black uppercase tracking-wider border-b border-slate-800/80 pb-3">Récapitulatif Ticket</h3>
            
            <div className="space-y-3 divide-y divide-slate-800/40">
              {order.items?.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-[11px] text-slate-450 pt-2.5 first:pt-0">
                  <span className="font-bold">
                    {item.quantity}x <strong className="text-white font-semibold">{item.name}</strong>
                  </span>
                  <span className="font-extrabold text-white">{item.price * item.quantity} MRU</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-800/80 pt-4 space-y-2 text-[10px] font-bold text-slate-450">
              <div className="flex justify-between">
                <span>Panier</span>
                <span className="text-white">{order.subtotal} MRU</span>
              </div>
              <div className="flex justify-between">
                <span>Course ({order.district})</span>
                <span className="text-white">{order.delivery_fee} MRU</span>
              </div>
              <div className="flex justify-between text-xs font-black text-white pt-2.5 border-t border-dashed border-slate-800">
                <span>Total Facturé</span>
                <span className="text-emerald-400 text-sm">{order.total} MRU</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
