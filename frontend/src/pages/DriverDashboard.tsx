import React, { useState, useEffect, useRef } from 'react';
import { Compass, CheckCircle, Navigation, Loader2, DollarSign, MapPin, Phone, Shield, ArrowRight } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import type { Order } from '../types';

// Coordonnées de simulation (itinéraire Chez Aminata -> Tevragh Zeina Client)
const ROUTE_STEPS = [
  { lat: 18.0900, lng: -15.9800 }, // Départ (Resto)
  { lat: 18.0908, lng: -15.9776 },
  { lat: 18.0916, lng: -15.9752 },
  { lat: 18.0924, lng: -15.9728 },
  { lat: 18.0932, lng: -15.9704 },
  { lat: 18.0940, lng: -15.9680 }  // Arrivée (Client)
];

export const DriverDashboard: React.FC = () => {
  const { user } = useAuth();
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  
  // États de simulation GPS
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const simIntervalRef = useRef<any | null>(null);

  // Charger les commandes du livreur
  const loadDriverData = async () => {
    try {
      // 1. Récupérer les commandes prêtes
      const availableRes = await api.get('/driver/orders/available');
      setAvailableOrders(availableRes.data);
    } catch (err) {
      console.error('Erreur chargement disponible livreur:', err);
    } finally {
      setLoading(false);
    }
  };

  // Interroger les courses disponibles régulièrement (polling léger pour la démo)
  useEffect(() => {
    loadDriverData();
    const interval = setInterval(loadDriverData, 6000);
    return () => clearInterval(interval);
  }, []);

  // Écouter le WebSocket global pour recevoir les alertes de commandes prêtes
  useEffect(() => {
    const ws = new WebSocket('ws://127.0.0.1:3000');

    ws.onopen = () => {
      console.log('[WS Driver] Subscribing to drivers channel');
      ws.send(JSON.stringify({
        action: 'subscribe',
        channel: 'drivers'
      }));
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.event === 'order_ready_for_pickup') {
          console.log('[WS Driver] Order ready for pickup alert:', payload.data);
          // Recharger pour intégrer la nouvelle course
          loadDriverData();
        }
      } catch (err) {
        console.error('[WS Driver] Error decoding ws payload:', err);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  // Assigner / Accepter une course
  const handleAcceptRun = async (order: Order) => {
    setActionLoadingId(order.id);
    try {
      const res = await api.post(`/orders/${order.id}/assign`);
      const updatedOrder = res.data.order;
      // Charger le détail avec relations
      const trackRes = await api.get(`/orders/${updatedOrder.id}/track`);
      
      const fullOrder = trackRes.data.order;
      setActiveOrder(fullOrder);
      setAvailableOrders((prev) => prev.filter((o) => o.id !== order.id));
      
      // Lancer la simulation GPS automatique dynamique
      startGPSSimulation(fullOrder);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erreur lors de l\'acceptation de la course.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Démarrer la simulation GPS dynamique
  const startGPSSimulation = (order: Order) => {
    if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    
    const startLat = order.restaurant?.latitude ? parseFloat(order.restaurant.latitude as any) : 18.0900;
    const startLng = order.restaurant?.longitude ? parseFloat(order.restaurant.longitude as any) : -15.9800;
    const endLat = order.latitude ? parseFloat(order.latitude as any) : 18.0940;
    const endLng = order.longitude ? parseFloat(order.longitude as any) : -15.9680;
    
    // Générer 6 étapes interpolées linéairement
    const steps: { lat: number; lng: number }[] = [];
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      steps.push({
        lat: startLat + (endLat - startLat) * t,
        lng: startLng + (endLng - startLng) * t,
      });
    }

    setIsSimulating(true);
    setSimStep(0);
    
    // Envoyer la première position (Restaurant)
    sendGPSLocation(steps[0].lat, steps[0].lng);

    let step = 1;
    simIntervalRef.current = setInterval(() => {
      if (step < steps.length) {
        setSimStep(step);
        sendGPSLocation(steps[step].lat, steps[step].lng);
        step++;
      } else {
        // Fin de l'itinéraire
        setIsSimulating(false);
        if (simIntervalRef.current) clearInterval(simIntervalRef.current);
      }
    }, 4000); // Mise à jour toutes les 4 secondes
  };

  // Envoyer la position au serveur Laravel
  const sendGPSLocation = async (lat: number, lng: number) => {
    try {
      await api.post('/driver/location', {
        latitude: lat,
        longitude: lng
      });
      console.log(`[GPS Sim] Location updated: ${lat}, ${lng}`);
    } catch (err) {
      console.error('Erreur mise à jour position GPS:', err);
    }
  };

  // Finaliser la livraison
  const handleDeliverRun = async () => {
    if (!activeOrder) return;
    setActionLoadingId(activeOrder.id);
    try {
      await api.post(`/orders/${activeOrder.id}/deliver`);
      alert('Course clôturée avec succès ! Le client a été notifié de la réception.');
      
      // Réinitialiser la simulation
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
      setActiveOrder(null);
      setIsSimulating(false);
      setSimStep(0);
      
      // Recharger
      loadDriverData();
    } catch (err) {
      alert('Erreur lors de la validation de la livraison.');
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-mauri-sand flex flex-col items-center justify-center p-6 text-slate-400">
        <Loader2 className="animate-spin h-12 w-12 text-mauri-green mb-4" />
        <p className="font-semibold text-sm">Chargement des courses de livraison...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header bar */}
      <div className="bg-mauri-dark text-white py-10 px-6 relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-r from-mauri-green/30 to-transparent"></div>
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <span className="text-mauri-gold font-extrabold text-xs uppercase tracking-wider">Portail Livreur</span>
            <h1 className="text-2xl md:text-3xl font-extrabold mt-1">{user?.name}</h1>
            <p className="text-slate-400 text-xs mt-1">Partenaire livreur certifié MauriFood • Moto n°12</p>
          </div>

          <div className="flex gap-4">
            <div className="bg-slate-800/80 border border-slate-700 px-4 py-3 rounded-2xl flex items-center gap-3">
              <div className="p-2 bg-mauri-green/20 text-mauri-green rounded-xl">
                <DollarSign size={20} />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">Gains estimés</div>
                <div className="text-lg font-bold text-white">240 MRU</div>
              </div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 px-4 py-3 rounded-2xl flex items-center gap-3">
              <div className="p-2 bg-mauri-gold/20 text-mauri-gold rounded-xl">
                <Compass size={20} />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">Zone active</div>
                <div className="text-lg font-bold text-white">Tevragh Zeina</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Main Column - Active Delivery OR Available list */}
        <div className="lg:col-span-2 space-y-6">
          {activeOrder ? (
            /* ACTIVE RUN CARD */
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                  <Navigation className="text-mauri-green animate-pulse" size={20} /> Course Active En Cours
                </h2>
                <span className="text-xs font-bold text-mauri-green bg-mauri-green/10 border border-mauri-green/20 px-3 py-1 rounded-full">
                  Statut : En Livraison
                </span>
              </div>

              {/* Delivery Details */}
              <div className="space-y-4 border-l-2 border-slate-100 pl-4 py-1">
                {/* Pick up restaurant */}
                <div className="space-y-1 relative">
                  <span className="absolute -left-[25px] top-1 bg-emerald-500 w-4 h-4 rounded-full border-2 border-white"></span>
                  <div className="text-xs text-slate-400 font-bold uppercase">Départ (Restaurant)</div>
                  <h4 className="font-bold text-slate-800 text-sm">{activeOrder.restaurant?.name}</h4>
                  <p className="text-xs text-slate-500">{activeOrder.restaurant?.description}</p>
                </div>

                {/* Drop off client */}
                <div className="space-y-1 relative pt-4">
                  <span className="absolute -left-[25px] top-5 bg-amber-500 w-4 h-4 rounded-full border-2 border-white"></span>
                  <div className="text-xs text-slate-400 font-bold uppercase">Arrivée (Client)</div>
                  <h4 className="font-bold text-slate-800 text-sm">{activeOrder.customer_name}</h4>
                  <p className="text-xs text-slate-500">
                    Quartier : <strong className="text-slate-800">{activeOrder.district}</strong>
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <Phone size={12} className="text-slate-400" />
                    Téléphone : <span className="font-bold text-slate-700">{activeOrder.customer_phone}</span>
                  </p>
                </div>
              </div>

              {/* GPS Simulator Widget */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-800 text-sm">Simulateur de géolocalisation GPS</h4>
                    <p className="text-slate-500 text-xs">Simule la moto qui se déplace de Tevragh Zeina vers le client</p>
                  </div>
                  
                  {isSimulating ? (
                    <span className="flex items-center gap-1.5 text-xs font-bold text-mauri-green bg-emerald-100/50 px-3 py-1.5 rounded-full">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                      En direct
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-slate-400 bg-slate-200 px-3 py-1.5 rounded-full">
                      Arrivé
                    </span>
                  )}
                </div>

                {/* Step indicator bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold text-slate-400">
                    <span>Chez Aminata</span>
                    <span>Progression : {Math.round((simStep / (ROUTE_STEPS.length - 1)) * 100)}%</span>
                    <span>Client</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden flex">
                    <div 
                      className="bg-mauri-green h-full rounded-full transition-all duration-1000"
                      style={{ width: `${(simStep / (ROUTE_STEPS.length - 1)) * 100}%` }}
                    />
                  </div>
                </div>

                {!isSimulating && simStep === 0 && (
                  <button
                    onClick={() => activeOrder && startGPSSimulation(activeOrder)}
                    className="w-full bg-slate-800 hover:bg-slate-900 text-white py-2.5 rounded-xl text-xs font-bold transition-all"
                  >
                    Lancer la simulation de trajet GPS
                  </button>
                )}
              </div>

              {/* Action delivery */}
              <button
                onClick={handleDeliverRun}
                disabled={actionLoadingId === activeOrder.id || isSimulating}
                className={`w-full py-4 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition-all ${
                  isSimulating 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-mauri-green text-white hover:bg-mauri-green-dark'
                }`}
              >
                {actionLoadingId === activeOrder.id ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <CheckCircle size={16} />
                )}
                {isSimulating ? 'Trajet en cours (Attendre livraison)...' : 'Marquer comme Livrée'}
              </button>
            </div>
          ) : (
            /* AVAILABLE RUNS LIST */
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-slate-800">Courses Disponibles à Proximité</h2>
              
              {availableOrders.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-400">
                  <Compass size={48} className="mx-auto opacity-30 text-mauri-green mb-3" />
                  <h3 className="font-bold text-base text-slate-700">Aucune course pour l'instant</h3>
                  <p className="text-xs max-w-xs mx-auto mt-1">
                    Dès qu'un restaurateur marque une commande prête pour le retrait, elle apparaîtra immédiatement ici.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {availableOrders.map((order) => (
                    <div 
                      key={order.id}
                      className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
                    >
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-slate-800 text-sm">{order.order_number}</span>
                          <span className="bg-mauri-gold/15 text-mauri-dark text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
                            Prêt pour Retrait
                          </span>
                        </div>

                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-center gap-1 text-slate-500 font-bold">
                            <MapPin size={14} className="text-mauri-green" />
                            Resto : <span className="text-slate-800">{order.restaurant?.name}</span>
                          </div>
                          <div className="flex items-center gap-1 text-slate-500 font-bold">
                            <MapPin size={14} className="text-amber-500" />
                            Client : <span className="text-slate-800">{order.district}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0">
                        <div className="text-left md:text-right">
                          <div className="text-[10px] text-slate-400 font-bold uppercase">Rémunération</div>
                          <div className="text-base font-extrabold text-mauri-green">{order.delivery_fee} MRU</div>
                        </div>

                        <button
                          onClick={() => handleAcceptRun(order)}
                          disabled={actionLoadingId === order.id}
                          className="bg-mauri-green text-white hover:bg-mauri-green-dark text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1"
                        >
                          {actionLoadingId === order.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <ArrowRight size={14} />
                          )}
                          Prendre la course
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column - Rules & Instructions */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Shield size={16} className="text-mauri-green" /> Charte de Qualité
            </h3>
            
            <ul className="text-xs text-slate-500 space-y-3 pl-1">
              <li className="flex items-start gap-2">
                <span className="text-mauri-green font-bold">1.</span>
                <span>Restez poli avec les clients et vérifiez la commande avant le départ.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-mauri-green font-bold">2.</span>
                <span>Le client peut suivre votre position sur sa carte en temps réel. Activez le GPS.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-mauri-green font-bold">3.</span>
                <span>En cas de paiement en espèces, encaissez la somme exacte indiquée sur la commande.</span>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};
