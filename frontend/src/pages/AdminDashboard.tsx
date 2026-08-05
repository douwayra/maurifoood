import React, { useState, useEffect } from 'react';
import { ShieldCheck, Plus, List, Loader2, DollarSign, ShoppingBag, Truck, Users, MapPin, Search, BarChart3 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import api from '../api';
import type { Order } from '../types';

// Icônes personnalisées pour la carte d'administration
const restaurantIcon = L.divIcon({
  html: `
    <div class="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500 text-slate-950 border-2 border-slate-900 shadow-lg text-xs font-black">
      🍳
    </div>
  `,
  className: 'custom-leaflet-icon',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const driverIcon = L.divIcon({
  html: `
    <div class="map-pulse-marker flex items-center justify-center w-9 h-9 rounded-full bg-[#00E676] text-slate-950 border-2 border-amber-400 shadow-lg text-xs font-black">
      🏍️
    </div>
  `,
  className: 'custom-leaflet-icon',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

const clientIcon = L.divIcon({
  html: `
    <div class="flex items-center justify-center w-8 h-8 rounded-full bg-amber-400 text-slate-950 border-2 border-slate-900 shadow-lg text-xs font-black">
      🏠
    </div>
  `,
  className: 'custom-leaflet-icon',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

// Recenter Map helper
const RecenterMap: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

interface AdminStats {
  totalRevenue: number;
  totalOrdersCount: number;
  partnerCount: number;
  activeDriversCount: number;
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats>({ totalRevenue: 0, totalOrdersCount: 0, partnerCount: 0, activeDriversCount: 0 });
  const [orders, setOrders] = useState<Order[]>([]);
  const [driverLocations, setDriverLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'kpis' | 'map' | 'restaurant' | 'driver'>('kpis');
  const [submitting, setSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [mapCenter, setMapCenter] = useState<[number, number]>([18.0900, -15.9800]);
  const [mapZoom, setMapZoom] = useState(13);
  const [selectedDriverId, setSelectedDriverId] = useState<number | null>(null);

  // Écouteur WebSocket pour la mise à jour des coordonnées des motos en temps réel
  useEffect(() => {
    const ws = new WebSocket('ws://127.0.0.1:3000');

    ws.onopen = () => {
      console.log('[WS Admin] Subscribed to admin channel');
      ws.send(JSON.stringify({
        type: 'subscribe',
        channel: 'admin'
      }));
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.event === 'driver_location_updated') {
          const newLoc = payload.data;
          setDriverLocations((prev) => {
            const existsIdx = prev.findIndex(loc => loc.driver_id === newLoc.driver_id || (loc.driver && loc.driver.id === newLoc.driver_id));
            if (existsIdx > -1) {
              const updated = [...prev];
              updated[existsIdx] = {
                ...updated[existsIdx],
                latitude: newLoc.latitude.toString(),
                longitude: newLoc.longitude.toString(),
                updated_at: newLoc.updated_at,
                driver: updated[existsIdx].driver || { id: newLoc.driver_id, name: newLoc.driver_name, phone: newLoc.driver_phone || '' }
              };
              return updated;
            } else {
              return [...prev, {
                id: Date.now(),
                driver_id: newLoc.driver_id,
                latitude: newLoc.latitude.toString(),
                longitude: newLoc.longitude.toString(),
                updated_at: newLoc.updated_at,
                driver: { id: newLoc.driver_id, name: newLoc.driver_name, phone: newLoc.driver_phone || '' }
              }];
            }
          });
        }
      } catch (err) {
        console.error('[WS Admin] Erreur WS admin :', err);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  // Formulaire Restaurant Owner
  const [restoName, setRestoName] = useState('');
  const [restoDesc, setRestoDesc] = useState('');
  const [restoCategories, setRestoCategories] = useState<string[]>(['cuisine-mauri']);
  const [restoOwnerName, setRestoOwnerName] = useState('');
  const [restoOwnerEmail, setRestoOwnerEmail] = useState('');
  const [restoOwnerPass, setRestoOwnerPass] = useState('');

  // Formulaire Livreur
  const [driverName, setDriverName] = useState('');
  const [driverEmail, setDriverEmail] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [driverPass, setDriverPass] = useState('');

  const fetchAdminStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data.stats);
      setOrders(res.data.orders || []);
      setDriverLocations(res.data.driverLocations || []);
    } catch (err) {
      console.error('Erreur stats admin :', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const handleCreateRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoName || !restoOwnerName || !restoOwnerEmail || !restoOwnerPass) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/admin/restaurants', {
        name: restoName,
        description: restoDesc,
        category_ids: restoCategories,
        owner_name: restoOwnerName,
        owner_email: restoOwnerEmail,
        owner_password: restoOwnerPass,
      });

      alert('Restaurant et son propriétaire créés avec succès !');
      setRestoName('');
      setRestoDesc('');
      setRestoOwnerName('');
      setRestoOwnerEmail('');
      setRestoOwnerPass('');
      fetchAdminStats();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erreur lors de la création du restaurant.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverName || !driverEmail || !driverPhone || !driverPass) {
      alert('Veuillez remplir tous les champs.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/admin/drivers', {
        name: driverName,
        email: driverEmail,
        phone: driverPhone,
        password: driverPass,
      });

      alert('Compte Livreur créé avec succès !');
      setDriverName('');
      setDriverEmail('');
      setDriverPhone('');
      setDriverPass('');
      fetchAdminStats();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erreur lors de la création du compte livreur.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070a13] flex flex-col items-center justify-center p-6 text-slate-400">
        <Loader2 className="animate-spin h-10 w-10 text-emerald-400 mb-4" />
        <p className="font-semibold text-xs text-slate-350">Chargement de la console administrative...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28 bg-[#070a13]">
      
      {/* Header bar */}
      <div className="bg-[#090D16] text-white py-8 px-6 border-b border-slate-800/80 shadow-md">
        <div className="max-w-5xl mx-auto">
          <span className="text-amber-400 font-extrabold text-[10px] uppercase tracking-widest block">Console d'Administration</span>
          <h1 className="text-2xl font-black mt-1">Superviseur Flotte & Activité</h1>
          <p className="text-slate-400 text-xs mt-1">Surveillez les commandes, gérez les restaurateurs, et tracez les livreurs à Nouakchott.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-6 space-y-6">
        
        {/* KPI Row cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex items-center gap-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
              <DollarSign size={18} />
            </div>
            <div>
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider block">Chiffre d'Affaires</span>
              <span className="text-sm font-black text-white">{stats.totalRevenue} MRU</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex items-center gap-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
              <ShoppingBag size={18} />
            </div>
            <div>
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider block">Volume total</span>
              <span className="text-sm font-black text-white">{stats.totalOrdersCount} commandes</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex items-center gap-3">
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl border border-amber-500/20">
              <Users size={18} />
            </div>
            <div>
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider block">Restaurants</span>
              <span className="text-sm font-black text-white">{stats.partnerCount} partenaires</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex items-center gap-3">
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-2xl border border-blue-500/20">
              <Truck size={18} />
            </div>
            <div>
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider block">Flotte active</span>
              <span className="text-sm font-black text-white">{stats.activeDriversCount} livreurs</span>
            </div>
          </div>
        </div>

        {/* Tabs switcher */}
        <div className="flex gap-2 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('kpis')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'kpis'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <List className="inline h-4 w-4 mr-1.5 -mt-0.5" /> Activité & Rapports
          </button>
          
          <button
            onClick={() => setActiveTab('map')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'map'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MapPin className="inline h-4 w-4 mr-1.5 -mt-0.5" /> Superviseur Flotte Live
          </button>
          
          <button
            onClick={() => setActiveTab('restaurant')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'restaurant'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Plus className="inline h-4 w-4 mr-1.5 -mt-0.5" /> Ajouter Resto
          </button>

          <button
            onClick={() => setActiveTab('driver')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'driver'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Plus className="inline h-4 w-4 mr-1.5 -mt-0.5" /> Ajouter Livreur
          </button>
        </div>

        {/* Tab 1: Live tracking fleet map */}
        {activeTab === 'map' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-5 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-extrabold text-white">Positionnement GPS en Direct</h2>
                <p className="text-[11px] text-slate-400 mt-1">Supervisez le transit des livreurs, les polylines de livraison active et les restaurants.</p>
              </div>
              <button 
                onClick={fetchAdminStats}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-850 text-slate-300 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer border border-slate-800"
              >
                Actualiser
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Panel: Driver List */}
              <div className="lg:col-span-1 flex flex-col space-y-4 max-h-[420px] overflow-y-auto pr-2 border-r border-slate-800">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Filtrer les livreurs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#070A13] border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  {driverLocations
                    .filter(loc => {
                      const name = loc.driver?.name || '';
                      return name.toLowerCase().includes(searchQuery.toLowerCase());
                    })
                    .map((loc) => {
                      const isSelected = selectedDriverId === (loc.driver_id || loc.driver?.id);
                      const activeOrder = orders.find(o => o.driver_id === loc.driver?.id && o.status === 'delivering');
                      const statusColor = activeOrder ? 'bg-amber-400' : 'bg-emerald-400';
                      const statusText = activeOrder ? `Course : ${activeOrder.order_number}` : 'Libre 🏍️';

                      return (
                        <div
                          key={loc.id || loc.driver_id}
                          onClick={() => {
                            const lat = parseFloat(loc.latitude);
                            const lng = parseFloat(loc.longitude);
                            if (!isNaN(lat) && !isNaN(lng)) {
                              setMapCenter([lat, lng]);
                              setMapZoom(15);
                              setSelectedDriverId(loc.driver_id || loc.driver?.id || null);
                            }
                          }}
                          className={`p-3 rounded-2xl border transition-all cursor-pointer text-left flex flex-col gap-1.5 ${
                            isSelected 
                              ? 'border-emerald-500 bg-emerald-500/5 shadow-md' 
                              : 'border-slate-800 bg-[#070A13]/40 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="font-extrabold text-white text-xs truncate max-w-[130px]">{loc.driver?.name || 'Motard'}</h4>
                            <span className="flex items-center gap-1.5 text-[9px] font-black text-slate-350 bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-800">
                              <span className={`w-1.5 h-1.5 rounded-full ${statusColor}`}></span>
                              {statusText}
                            </span>
                          </div>
                          
                          <div className="text-[10px] text-slate-400 flex flex-col">
                            <span className="font-semibold">📞 {loc.driver?.phone || 'Non renseigné'}</span>
                            <span className="text-[9px] text-slate-500 mt-0.5">Ping : {new Date(loc.updated_at).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Right Panel: Map */}
              <div className="lg:col-span-2 flex flex-col space-y-4">
                <div className="h-[420px] w-full rounded-2xl overflow-hidden border border-slate-800 relative">
                  <MapContainer center={mapCenter} zoom={mapZoom} scrollWheelZoom={false} className="w-full h-full">
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <RecenterMap center={mapCenter} zoom={mapZoom} />
                    
                    {/* Drivers */}
                    {driverLocations.map((loc) => {
                      const lat = parseFloat(loc.latitude);
                      const lng = parseFloat(loc.longitude);
                      if (isNaN(lat) || isNaN(lng)) return null;
                      return (
                        <Marker key={loc.id || loc.driver_id} position={[lat, lng]} icon={driverIcon}>
                          <Popup>
                            <div className="p-1 space-y-1 font-sans text-xs">
                              <strong className="text-slate-800 block">🏍️ {loc.driver?.name}</strong>
                              <span className="text-slate-500">Tél : {loc.driver?.phone}</span>
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                    
                    {/* Restaurants */}
                    {Array.from(new Map(
                      orders
                        .filter(o => o.status === 'preparing' || o.status === 'delivering')
                        .map(o => [o.restaurant?.id, o.restaurant])
                    ).values()).map((resto: any) => {
                      if (!resto) return null;
                      return (
                        <Marker key={resto.id} position={[resto.latitude, resto.longitude]} icon={restaurantIcon}>
                          <Popup><span className="text-xs font-bold text-slate-800">🍳 {resto.name}</span></Popup>
                        </Marker>
                      );
                    })}

                    {/* Clients and Polylines */}
                    {orders
                      .filter(o => o.status === 'delivering' && o.latitude !== null && o.longitude !== null)
                      .map((order) => {
                        const rLat = order.restaurant?.latitude || 18.0900;
                        const rLng = order.restaurant?.longitude || -15.9800;
                        const cLat = order.latitude!;
                        const cLng = order.longitude!;
                        return (
                          <React.Fragment key={order.id}>
                            <Polyline positions={[[rLat, rLng], [cLat, cLng]]} pathOptions={{ color: '#D4AF37', weight: 2.5, dashArray: '5, 10' }} />
                            <Marker position={[cLat, cLng]} icon={clientIcon}>
                              <Popup>
                                <div className="text-xs">
                                  <strong className="text-slate-800">{order.customer_name} ({order.district})</strong>
                                  <p className="text-slate-500">Commande {order.order_number}</p>
                                </div>
                              </Popup>
                            </Marker>
                          </React.Fragment>
                        );
                      })}
                  </MapContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Activity KPI and Analytical SVGs */}
        {activeTab === 'kpis' && (
          <div className="space-y-6">
            
            {/* SVG Charts section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Sales activity chart */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5"><BarChart3 size={15} className="text-emerald-400" /> Commandes par heure</h3>
                  <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10">Simulé Temps réel</span>
                </div>
                
                {/* SVG line chart */}
                <div className="relative pt-2">
                  <svg viewBox="0 0 500 200" className="w-full h-40 text-emerald-400">
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="50" x2="500" y2="50" stroke="#1e293b" strokeDasharray="4,4" />
                    <line x1="0" y1="100" x2="500" y2="100" stroke="#1e293b" strokeDasharray="4,4" />
                    <line x1="0" y1="150" x2="500" y2="150" stroke="#1e293b" strokeDasharray="4,4" />
                    <path
                      d="M 0 170 Q 70 140 140 150 T 280 80 T 420 50 L 500 35 L 500 200 L 0 200 Z"
                      fill="url(#chartGrad)"
                    />
                    <path
                      d="M 0 170 Q 70 140 140 150 T 280 80 T 420 50 L 500 35"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="2.5"
                    />
                    <circle cx="140" cy="150" r="3.5" fill="#D4AF37" />
                    <circle cx="280" cy="80" r="3.5" fill="#D4AF37" />
                    <circle cx="420" cy="50" r="3.5" fill="#D4AF37" />
                  </svg>
                  <div className="flex justify-between text-[9px] text-slate-500 font-bold px-1 mt-1">
                    <span>10:00</span>
                    <span>13:00</span>
                    <span>16:00</span>
                    <span>19:00</span>
                    <span>22:00</span>
                  </div>
                </div>
              </div>

              {/* District splittings progress */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5"><MapPin size={15} className="text-emerald-400" /> Répartition des ventes par quartier</h3>
                <div className="space-y-3.5 pt-2">
                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                      <span>Tevragh Zeina</span>
                      <span className="text-white">45%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mt-1.5">
                      <div className="bg-emerald-400 h-full rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                      <span>Ksar</span>
                      <span className="text-white">22%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mt-1.5">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: '22%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                      <span>Carrefour</span>
                      <span className="text-white">18%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mt-1.5">
                      <div className="bg-blue-400 h-full rounded-full" style={{ width: '18%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                      <span>Arafat & Sebkha</span>
                      <span className="text-white">15%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mt-1.5">
                      <div className="bg-purple-400 h-full rounded-full" style={{ width: '15%' }}></div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Transactions log table */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <h2 className="text-xs font-black text-white uppercase tracking-wider">Activité Système Récente</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-wider font-extrabold">
                      <th className="pb-3 pl-2 text-[10px]">Commande</th>
                      <th className="pb-3 text-[10px]">Restaurant</th>
                      <th className="pb-3 text-[10px]">Client (Quartier)</th>
                      <th className="pb-3 text-[10px]">Livreur</th>
                      <th className="pb-3 text-[10px] text-right pr-2">Total</th>
                      <th className="pb-3 text-[10px] text-center">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-slate-300">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-950/40 transition-colors">
                        <td className="py-3 font-bold text-white pl-2">{o.order_number}</td>
                        <td className="py-3 font-semibold">{o.restaurant?.name || 'Inconnu'}</td>
                        <td className="py-3">
                          <div className="font-bold text-white">{o.customer_name}</div>
                          <div className="text-[9px] text-slate-500 font-semibold">{o.district}</div>
                        </td>
                        <td className="py-3 text-slate-400">{o.driver?.name || 'Non attribué'}</td>
                        <td className="py-3 text-right pr-2 font-black text-emerald-400">{o.total} MRU</td>
                        <td className="py-3">
                          <div className="flex justify-center">
                            <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider border ${
                              o.status === 'delivered'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : o.status === 'delivering'
                                ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            }`}>
                              {o.status === 'delivered' ? 'Livré' : o.status === 'delivering' ? 'En Route' : 'Attente'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Tab 3: Create restaurant */}
        {activeTab === 'restaurant' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl max-w-2xl mx-auto space-y-5">
            <div>
              <h2 className="text-sm font-black text-white uppercase tracking-wider">Ajouter un restaurant partenaire</h2>
              <p className="text-xs text-slate-400 mt-1">Créez le profil du restaurant et son compte d'accès propriétaire associé.</p>
            </div>
            
            <form onSubmit={handleCreateRestaurant} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black text-slate-500 uppercase">Nom du Restaurant</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Sahara Gastronomie"
                    value={restoName}
                    onChange={(e) => setRestoName(e.target.value)}
                    className="w-full bg-[#070A13] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black text-slate-500 uppercase">Catégorie</label>
                  <select
                    value={restoCategories[0]}
                    onChange={(e) => setRestoCategories([e.target.value])}
                    className="w-full bg-[#070A13] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  >
                    <option value="cuisine-mauri">Cuisine Mauritanienne 🇲🇷</option>
                    <option value="grillades">Grillades & Méchoui 🍖</option>
                    <option value="pizzas">Pizzas 🍕</option>
                    <option value="fast-food">Burgers & Fast-Food 🍔</option>
                    <option value="sandwichs">Sandwichs 🌯</option>
                    <option value="boissons">Boissons & Thé 🍵</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase">Description / Slogan</label>
                <textarea
                  placeholder="Ex: Les meilleurs plats traditionnels de la capitale..."
                  value={restoDesc}
                  onChange={(e) => setRestoDesc(e.target.value)}
                  className="w-full bg-[#070A13] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 h-20 focus:outline-none focus:border-emerald-500/50 resize-none"
                />
              </div>

              <hr className="border-slate-800" />
              <h3 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Compte Propriétaire</h3>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black text-slate-500 uppercase">Nom Complet du Gérant</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Ely Ould Mohamed"
                    value={restoOwnerName}
                    onChange={(e) => setRestoOwnerName(e.target.value)}
                    className="w-full bg-[#070A13] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black text-slate-500 uppercase">Adresse Email</label>
                    <input
                      type="email"
                      required
                      placeholder="gerant@sahara.mr"
                      value={restoOwnerEmail}
                      onChange={(e) => setRestoOwnerEmail(e.target.value)}
                      className="w-full bg-[#070A13] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-black text-slate-500 uppercase">Mot de passe temporaire</label>
                    <input
                      type="password"
                      required
                      placeholder="Min 6 caractères"
                      value={restoOwnerPass}
                      onChange={(e) => setRestoOwnerPass(e.target.value)}
                      className="w-full bg-[#070A13] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-emerald-500 text-slate-950 hover:bg-emerald-600 py-3 rounded-xl font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-4"
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
                Enregistrer le Partenaire
              </button>
            </form>
          </div>
        )}

        {/* Tab 4: Create driver */}
        {activeTab === 'driver' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl max-w-xl mx-auto space-y-5">
            <div>
              <h2 className="text-sm font-black text-white uppercase tracking-wider">Enregistrer un nouveau livreur</h2>
              <p className="text-xs text-slate-400 mt-1">Créez le profil d'un livreur partenaire avec ses accès de connexion.</p>
            </div>
            
            <form onSubmit={handleCreateDriver} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase">Nom Complet du Motard</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Sidi Ould Babacar"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full bg-[#070A13] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase">Numéro de Téléphone</label>
                <input
                  type="tel"
                  required
                  placeholder="Ex: +222 47 00 11 22"
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  className="w-full bg-[#070A13] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black text-slate-500 uppercase">Adresse Email</label>
                  <input
                    type="email"
                    required
                    placeholder="sidi@maurifood.mr"
                    value={driverEmail}
                    onChange={(e) => setDriverEmail(e.target.value)}
                    className="w-full bg-[#070A13] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black text-slate-500 uppercase">Mot de passe</label>
                  <input
                    type="password"
                    required
                    placeholder="Minimum 6 caractères"
                    value={driverPass}
                    onChange={(e) => setDriverPass(e.target.value)}
                    className="w-full bg-[#070A13] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-emerald-500 text-slate-950 hover:bg-emerald-600 py-3 rounded-xl font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-4"
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
                Créer le Compte Livreur
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};
