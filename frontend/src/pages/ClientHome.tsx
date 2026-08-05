import React, { useState, useEffect } from 'react';
import { Search, Star, Clock, MapPin, ChevronRight, Compass, Sparkles, User, Plus, CreditCard, Copy, Check, Users, TrendingUp, Coins, Heart, Award, Trash2, Loader2 } from 'lucide-react';
import api from '../api';
import type { Restaurant, Order, SavedAddress, SavedCard } from '../types';

interface ClientHomeProps {
  onSelectRestaurant: (slug: string) => void;
}

const CATEGORIES = [
  { id: 'all', label: 'Tout', emoji: '🍽️' },
  { id: 'cuisine-mauri', label: 'Cuisine Mauritanienne', emoji: '🇲🇷' },
  { id: 'grillades', label: 'Grillades & Méchoui', emoji: '🍖' },
  { id: 'pizzas', label: 'Pizzas', emoji: '🍕' },
  { id: 'fast-food', label: 'Burgers', emoji: '🍔' },
  { id: 'sandwichs', label: 'Sandwichs & Wraps', emoji: '🌯' },
  { id: 'boissons', label: 'Boissons & Ataya', emoji: '🍵' },
];

export const ClientHome: React.FC<ClientHomeProps> = ({ onSelectRestaurant }) => {
  // Navigation tabs: 'discover' | 'profile' | 'referral' | 'investor'
  const [activeTab, setActiveTab] = useState<'discover' | 'profile' | 'referral' | 'investor'>('discover');

  // Discover state
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);

  // Profile / Dashboard state
  const [dashboardData, setDashboardData] = useState<{
    cashback_balance: number;
    loyalty_points: number;
    saved_addresses: SavedAddress[];
    saved_cards: SavedCard[];
    active_orders: Order[];
    past_orders: Order[];
    favorites: Restaurant[];
  } | null>(null);

  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  // Forms states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: '', address: '', district: 'Tevragh Zeina', latitude: 18.0940, longitude: -15.9680 });
  const [showCardForm, setShowCardForm] = useState(false);
  const [newCard, setNewCard] = useState({ brand: 'visa', last4: '', expiry: '', holder: '' });

  // Referral states
  const [copiedReferral, setCopiedReferral] = useState(false);

  // Investor states
  const [simulatedYear, setSimulatedYear] = useState<2026 | 2027 | 2028 | 2029 | 2030>(2026);

  // Load restaurants
  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoadingRestaurants(true);
      try {
        const res = await api.get('/restaurants', {
          params: searchQuery ? { q: searchQuery } : {}
        });
        setRestaurants(res.data);
      } catch (err) {
        console.error('Erreur restaurants :', err);
      } finally {
        setLoadingRestaurants(false);
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchRestaurants();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Load dashboard data when Profile tab is active
  const fetchDashboard = async () => {
    setLoadingDashboard(true);
    try {
      const res = await api.get('/client/dashboard');
      setDashboardData(res.data);
      setFavoriteIds(res.data.favorites.map((f: Restaurant) => f.id));
    } catch (err) {
      console.error('Erreur dashboard client :', err);
    } finally {
      setLoadingDashboard(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'profile' || activeTab === 'discover') {
      fetchDashboard();
    }
  }, [activeTab]);

  const toggleFavorite = async (restaurantId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await api.post('/client/favorites', { restaurant_id: restaurantId });
      if (res.data.is_favorite) {
        setFavoriteIds(prev => [...prev, restaurantId]);
      } else {
        setFavoriteIds(prev => prev.filter(id => id !== restaurantId));
      }
      // Re-fetch list if in profile tab
      if (activeTab === 'profile') {
        fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/client/addresses', newAddress);
      if (dashboardData) {
        setDashboardData({ ...dashboardData, saved_addresses: res.data.saved_addresses });
      }
      setShowAddressForm(false);
      setNewAddress({ label: '', address: '', district: 'Tevragh Zeina', latitude: 18.0940, longitude: -15.9680 });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      const res = await api.delete(`/client/addresses/${id}`);
      if (dashboardData) {
        setDashboardData({ ...dashboardData, saved_addresses: res.data.saved_addresses });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/client/cards', newCard);
      if (dashboardData) {
        setDashboardData({ ...dashboardData, saved_cards: res.data.saved_cards });
      }
      setShowCardForm(false);
      setNewCard({ brand: 'visa', last4: '', expiry: '', holder: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCard = async (id: number) => {
    try {
      const res = await api.delete(`/client/cards/${id}`);
      if (dashboardData) {
        setDashboardData({ ...dashboardData, saved_cards: res.data.saved_cards });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyReferralCode = () => {
    navigator.clipboard.writeText('https://maurifood.mr/join?ref=MF-MARIEM-500');
    setCopiedReferral(true);
    setTimeout(() => setCopiedReferral(false), 2000);
  };

  // Projections investisseurs selon l'année
  const getInvestorData = () => {
    const data = {
      2026: { restaurants: 5, orders: 300, revenue: '1,2M', expansion: ['Nouakchott'], activeNodes: ['NKC'] },
      2027: { restaurants: 35, orders: 2500, revenue: '9,8M', expansion: ['Nouakchott', 'Nouadhibou'], activeNodes: ['NKC', 'NDB'] },
      2028: { restaurants: 75, orders: 12000, revenue: '48M', expansion: ['Nouakchott', 'Nouadhibou', 'Rosso'], activeNodes: ['NKC', 'NDB', 'RSO'] },
      2029: { restaurants: 120, orders: 45000, revenue: '180M', expansion: ['Nouakchott', 'Nouadhibou', 'Rosso', 'Zouerate'], activeNodes: ['NKC', 'NDB', 'RSO', 'ZRT'] },
      2030: { restaurants: 200, orders: 100000, revenue: '450M', expansion: ['Toute la Mauritanie', 'Sénégal (Dakar)'], activeNodes: ['NKC', 'NDB', 'RSO', 'ZRT', 'DKR'] },
    };
    return data[simulatedYear];
  };

  const filteredRestaurants = restaurants.filter((r) => {
    return selectedCategory === 'all' || r.category_ids.includes(selectedCategory);
  });

  const investorData = getInvestorData();

  return (
    <div className="min-h-screen pb-28 bg-[#070A13]">
      
      {/* Sub-Header Navigation Tabs */}
      <div className="bg-[#090D16]/50 border-b border-slate-800/40 sticky top-[72px] z-30 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('discover')}
            className={`flex items-center gap-2 px-4.5 py-2 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer ${
              activeTab === 'discover'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            🍽️ Découvrir
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4.5 py-2 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            👤 Mon Espace
          </button>
          <button
            onClick={() => setActiveTab('referral')}
            className={`flex items-center gap-2 px-4.5 py-2 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer ${
              activeTab === 'referral'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            🎁 Parrainage
          </button>
          <button
            onClick={() => setActiveTab('investor')}
            className={`flex items-center gap-2 px-4.5 py-2 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer ${
              activeTab === 'investor'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            📈 Pitch Investisseurs
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-6">
        
        {/* TAB 1: DISCOVER */}
        {activeTab === 'discover' && (
          <div className="space-y-8">
            
            {/* Search and Hero Pitch Panel */}
            <div className="relative rounded-3xl bg-gradient-to-br from-slate-900/90 to-[#0e1629] p-8 overflow-hidden border border-slate-800/80 shadow-2xl">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(16,185,129,0.08),transparent)]" />
              
              <div className="max-w-xl relative z-10 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                  <Sparkles size={12} className="text-amber-400 animate-spin" />
                  Moteur intelligent v2
                </div>
                
                <h1 className="text-3xl md:text-4xl font-black text-white leading-tight">
                  La cuisine mauritanienne, <br />
                  <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                    livrée à la vitesse de l'éclair.
                  </span>
                </h1>
                
                <p className="text-slate-400 text-xs md:text-sm font-medium leading-relaxed">
                  Du poisson frais braisé au couscous de chameau, explorez nos spécialités avec des temps d'acheminement optimisés par IA.
                </p>

                {/* Instant Search Engine */}
                <div className="relative mt-6 shadow-2xl rounded-2xl border border-slate-850">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500">
                    <Search size={18} className="text-emerald-400" />
                  </span>
                  <input
                    type="text"
                    placeholder="Qu'aimeriez-vous manger ? (ex: poisson, thieb, pizza, burger)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#070A13] text-white rounded-2xl pl-11 pr-4 py-4 text-xs font-semibold placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all border-none"
                  />
                </div>
              </div>
            </div>

            {/* Categories bar */}
            <div className="space-y-4">
              <h2 className="text-sm font-black text-slate-200 flex items-center gap-2">
                <Compass className="h-4.5 w-4.5 text-emerald-400" /> Catégories populaires
              </h2>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex items-center gap-2 px-4.5 py-3 rounded-2xl text-[11px] font-black transition-all shrink-0 border cursor-pointer hover:scale-[1.03] ${
                      selectedCategory === cat.id
                        ? 'bg-emerald-500 text-slate-950 border-transparent shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                        : 'bg-slate-900 text-slate-350 border-slate-800/80 hover:text-white'
                    }`}
                  >
                    <span className="text-base">{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Restaurants */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black text-slate-250">
                  {selectedCategory === 'all' 
                    ? 'Restaurants disponibles' 
                    : `Sélection : ${CATEGORIES.find(c => c.id === selectedCategory)?.label}`}
                </h2>
                <span className="text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                  {filteredRestaurants.length} adresses trouvées
                </span>
              </div>

              {loadingRestaurants ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[1, 2].map((i) => (
                    <div key={i} className="animate-pulse bg-slate-900 border border-slate-800 rounded-3xl h-64 flex flex-col overflow-hidden">
                      <div className="bg-slate-800 h-40"></div>
                      <div className="p-5 space-y-2 flex-1">
                        <div className="h-4 bg-slate-800 rounded w-2/3"></div>
                        <div className="h-3 bg-slate-800 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredRestaurants.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-500 space-y-3">
                  <Compass size={40} className="mx-auto text-emerald-400 animate-pulse" />
                  <h3 className="font-bold text-sm text-slate-300">Aucun établissement trouvé</h3>
                  <p className="text-xs max-w-xs mx-auto">Essayez d'autres mots clés ou une autre catégorie.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredRestaurants.map((resto) => (
                    <div
                      key={resto.id}
                      onClick={() => onSelectRestaurant(resto.slug)}
                      className="bg-slate-900 rounded-[24px] border border-slate-800/80 overflow-hidden hover:shadow-2xl hover:border-emerald-500/30 hover:-translate-y-1.5 transition-all duration-300 group cursor-pointer flex flex-col justify-between"
                    >
                      {/* Banner Image */}
                      <div className="relative h-44 overflow-hidden bg-slate-950">
                        <img
                          src={resto.image}
                          alt={resto.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        />
                        
                        {/* Favorite button */}
                        <button
                          onClick={(e) => toggleFavorite(resto.id, e)}
                          className="absolute top-4 left-4 p-2 bg-slate-950/80 hover:bg-slate-950 text-white rounded-xl backdrop-blur-sm border border-white/10 transition-transform active:scale-90"
                        >
                          <Heart size={14} className={favoriteIds.includes(resto.id) ? 'fill-red-500 text-red-500' : 'text-slate-300'} />
                        </button>

                        {/* Rating Badge */}
                        <div className="absolute top-4 right-4 bg-slate-950/90 backdrop-blur-md px-2.5 py-1.5 rounded-xl flex items-center gap-1 border border-white/10">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          <span className="text-xs font-black text-white">{resto.rating}</span>
                          <span className="text-[9px] text-slate-400 font-bold">({resto.reviews_count})</span>
                        </div>

                        <div className="absolute bottom-4 left-4 flex gap-1.5 flex-wrap">
                          {resto.category_ids.map((catId) => (
                            <span key={catId} className="bg-slate-950/90 backdrop-blur-xs text-amber-400 text-[9px] font-black px-2.5 py-1 rounded-lg uppercase border border-white/10">
                              {CATEGORIES.find((c) => c.id === catId)?.label || catId}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3 bg-[#0d1324]/40">
                        <div>
                          <div className="flex items-start justify-between">
                            <h3 className="text-sm font-extrabold text-white group-hover:text-emerald-400 transition-colors leading-snug">
                              {resto.name}
                            </h3>
                            <ChevronRight className="h-4.5 w-4.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                          </div>
                          <p className="text-slate-400 text-xs mt-1 leading-relaxed text-truncate-2 font-medium">
                            {resto.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 pt-3 border-t border-slate-800/80 text-slate-400 text-[11px] font-bold">
                          <div className="flex items-center gap-1.5">
                            <Clock size={13} className="text-emerald-400" />
                            <span>{resto.delivery_time} min</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin size={13} className="text-emerald-400" />
                            <span>{resto.distance} km</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: PROFILE / SPACE CLIENT */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            {loadingDashboard ? (
              <div className="flex items-center justify-center py-20 text-slate-500">
                <Loader2 className="animate-spin text-emerald-400 h-8 w-8 mr-2" /> Chargement de l'espace client...
              </div>
            ) : dashboardData ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Panel: Loyalty, Balances & Favorites */}
                <div className="space-y-6 lg:col-span-1">
                  
                  {/* Profile Balances Card */}
                  <div className="bg-[#0e1629] border border-slate-800 rounded-3xl p-5 relative overflow-hidden shadow-xl">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full blur-xl"></div>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-white">Mariem Mint Ahmed</h3>
                        <span className="text-[10px] text-slate-400 font-semibold">{dashboardData.loyalty_points >= 500 ? 'Membre Or 👑' : 'Membre Argent ⭐'}</span>
                      </div>
                    </div>

                    {/* Progress to next tier */}
                    <div className="mt-5 space-y-2">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-slate-400 flex items-center gap-1"><Award size={12} className="text-amber-400" /> Niveau Fidélité</span>
                        <span className="text-white">{dashboardData.loyalty_points} / 500 pts</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${Math.min(100, (dashboardData.loyalty_points / 500) * 100)}%` }}></div>
                      </div>
                      <p className="text-[9px] text-slate-500 font-semibold text-right">Plus que {Math.max(0, 500 - dashboardData.loyalty_points)} pts pour le statut Or !</p>
                    </div>

                    {/* Balances */}
                    <div className="mt-5 grid grid-cols-2 gap-3 pt-4 border-t border-slate-800">
                      <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                        <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider block">Solde Cashback</span>
                        <span className="text-sm font-black text-emerald-400 mt-1 block">{dashboardData.cashback_balance} MRU</span>
                      </div>
                      <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                        <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider block">Points gagnés</span>
                        <span className="text-sm font-black text-amber-400 mt-1 block">{dashboardData.loyalty_points} pts</span>
                      </div>
                    </div>
                  </div>

                  {/* Favorites list */}
                  <div className="bg-[#0e1629] border border-slate-800 rounded-3xl p-5 space-y-4">
                    <h3 className="text-xs font-black text-white flex items-center gap-1.5"><Heart size={14} className="text-red-500" /> Restaurants favoris</h3>
                    {dashboardData.favorites.length === 0 ? (
                      <p className="text-[10px] text-slate-500 py-2">Aucun favori pour le moment.</p>
                    ) : (
                      <div className="space-y-3">
                        {dashboardData.favorites.map(f => (
                          <div
                            key={f.id}
                            onClick={() => onSelectRestaurant(f.slug)}
                            className="flex items-center justify-between p-2 rounded-xl bg-slate-950/40 border border-slate-800/40 hover:border-emerald-500/20 cursor-pointer transition-all"
                          >
                            <div className="flex items-center gap-2">
                              <img src={f.image} alt={f.name} className="w-8 h-8 rounded-lg object-cover" />
                              <span className="text-xs font-bold text-white truncate max-w-[120px]">{f.name}</span>
                            </div>
                            <button
                              onClick={(e) => toggleFavorite(f.id, e)}
                              className="text-red-500 hover:scale-110 p-1 cursor-pointer"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Panel: Address & Cards, Active / Past Orders */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Active Orders Trackers */}
                  {dashboardData.active_orders.length > 0 && (
                    <div className="bg-[#0e1629] border border-emerald-500/20 rounded-3xl p-5 space-y-3.5 shadow-lg shadow-emerald-500/5">
                      <h3 className="text-xs font-black text-white flex items-center gap-1.5">
                        <Clock size={14} className="text-emerald-400 animate-spin" /> Commande active
                      </h3>
                      {dashboardData.active_orders.map(order => (
                        <div key={order.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col md:flex-row justify-between md:items-center gap-4">
                          <div>
                            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">{order.order_number}</span>
                            <h4 className="text-xs font-black text-white mt-1">{order.restaurant?.name}</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">{order.district} • {order.total} MRU</p>
                          </div>
                          
                          {/* Order State Slider representation */}
                          <div className="flex items-center gap-1 bg-slate-900 p-1.5 rounded-xl border border-slate-800 self-start md:self-auto">
                            <span className="text-[10px] px-3.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-extrabold uppercase tracking-wide">
                              {order.status === 'received' ? 'Reçue 📦' : order.status === 'preparing' ? 'Préparation 🍳' : 'En livraison 🏍️'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Past Orders History */}
                  <div className="bg-[#0e1629] border border-slate-800 rounded-3xl p-5 space-y-4">
                    <h3 className="text-xs font-black text-white flex items-center gap-1.5"><Clock size={14} className="text-amber-400" /> Historique des commandes</h3>
                    {dashboardData.past_orders.length === 0 ? (
                      <p className="text-[10px] text-slate-500 py-4 text-center">Aucune commande passée dans l'historique.</p>
                    ) : (
                      <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
                        {dashboardData.past_orders.map(order => (
                          <div key={order.id} className="p-3.5 rounded-2xl bg-slate-950/40 border border-slate-850 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-bold text-slate-500">{order.order_number}</span>
                                <span className="text-[9px] text-slate-500 font-semibold">{new Date(order.created_at).toLocaleDateString()}</span>
                              </div>
                              <h4 className="text-xs font-extrabold text-white mt-1">{order.restaurant?.name}</h4>
                              <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-sm">
                                {order.items?.map(it => `${it.quantity}x ${it.name}`).join(', ')}
                              </p>
                            </div>
                            
                            <div className="text-right flex sm:flex-col items-between justify-between sm:justify-start gap-1">
                              <span className="text-xs font-black text-white">{order.total} MRU</span>
                              <span className="text-[9px] font-extrabold text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 uppercase">Livré ✅</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Saved Addresses & Payment Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    
                    {/* Saved Addresses */}
                    <div className="bg-[#0e1629] border border-slate-800 rounded-3xl p-5 space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs font-black text-white flex items-center gap-1.5"><MapPin size={14} className="text-emerald-400" /> Adresses</h3>
                        <button
                          onClick={() => setShowAddressForm(!showAddressForm)}
                          className="p-1.5 bg-emerald-500 text-slate-950 rounded-xl hover:scale-105 transition-all cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {showAddressForm && (
                        <form onSubmit={handleAddAddress} className="p-3 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-3">
                          <input
                            type="text"
                            placeholder="Nom (ex: Maison, Bureau)"
                            required
                            value={newAddress.label}
                            onChange={e => setNewAddress({ ...newAddress, label: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-[11px] focus:outline-none text-white"
                          />
                          <input
                            type="text"
                            placeholder="Adresse complète"
                            required
                            value={newAddress.address}
                            onChange={e => setNewAddress({ ...newAddress, address: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-[11px] focus:outline-none text-white"
                          />
                          <select
                            value={newAddress.district}
                            onChange={e => setNewAddress({ ...newAddress, district: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-[11px] focus:outline-none text-white"
                          >
                            <option value="Tevragh Zeina">Tevragh Zeina</option>
                            <option value="Ksar">Ksar</option>
                            <option value="Arafat">Arafat</option>
                            <option value="Sebkha">Sebkha</option>
                            <option value="Dar Naim">Dar Naim</option>
                            <option value="Carrefour">Carrefour</option>
                          </select>
                          <button type="submit" className="w-full py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl text-[10px] cursor-pointer">
                            Valider
                          </button>
                        </form>
                      )}

                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {dashboardData.saved_addresses.map(addr => (
                          <div key={addr.id} className="flex justify-between items-center p-3 rounded-2xl bg-slate-950/40 border border-slate-850">
                            <div>
                              <h4 className="text-xs font-bold text-white">{addr.label}</h4>
                              <p className="text-[10px] text-slate-400 mt-0.5">{addr.address}</p>
                            </div>
                            <button
                              onClick={() => handleDeleteAddress(addr.id)}
                              className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Saved Cards */}
                    <div className="bg-[#0e1629] border border-slate-800 rounded-3xl p-5 space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs font-black text-white flex items-center gap-1.5"><CreditCard size={14} className="text-emerald-400" /> Cartes bancaires</h3>
                        <button
                          onClick={() => setShowCardForm(!showCardForm)}
                          className="p-1.5 bg-emerald-500 text-slate-950 rounded-xl hover:scale-105 transition-all cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {showCardForm && (
                        <form onSubmit={handleAddCard} className="p-3 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-3">
                          <input
                            type="text"
                            placeholder="Titulaire de la carte"
                            required
                            value={newCard.holder}
                            onChange={e => setNewCard({ ...newCard, holder: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-[11px] focus:outline-none text-white"
                          />
                          <input
                            type="text"
                            placeholder="4 derniers chiffres (ex: 4242)"
                            required
                            maxLength={4}
                            value={newCard.last4}
                            onChange={e => setNewCard({ ...newCard, last4: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-[11px] focus:outline-none text-white"
                          />
                          <input
                            type="text"
                            placeholder="Expiration (MM/AA)"
                            required
                            value={newCard.expiry}
                            onChange={e => setNewCard({ ...newCard, expiry: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-[11px] focus:outline-none text-white"
                          />
                          <button type="submit" className="w-full py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl text-[10px] cursor-pointer">
                            Valider
                          </button>
                        </form>
                      )}

                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {dashboardData.saved_cards.map(c => (
                          <div key={c.id} className="flex justify-between items-center p-3 rounded-2xl bg-slate-950/40 border border-slate-850">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-6 rounded bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-[8px] uppercase text-emerald-400">
                                {c.brand}
                              </div>
                              <div>
                                <h4 className="text-xs font-bold text-white">•••• •••• •••• {c.last4}</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5">{c.holder} • Exp: {c.expiry}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeleteCard(c.id)}
                              className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                </div>

              </div>
            ) : null}
          </div>
        )}

        {/* TAB 3: REFERRAL */}
        {activeTab === 'referral' && (
          <div className="max-w-2xl mx-auto space-y-6 py-6">
            <div className="bg-[#0e1629] border border-slate-800 rounded-3xl p-8 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl"></div>
              
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20 text-3xl mb-5 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                🎁
              </div>

              <h2 className="text-2xl font-black text-white">Programme de Parrainage MauriFood</h2>
              <p className="text-slate-400 text-xs mt-2 max-w-md mx-auto leading-relaxed">
                Invite tes amis à commander sur MauriFood. Dès qu'un ami valide sa première commande, vous gagnez chacun **500 MRU** crédités sur votre compte Cashback !
              </p>

              {/* Referral Link Copy Bar */}
              <div className="mt-8 flex bg-[#070A13] border border-slate-800 rounded-2xl p-1.5 max-w-md mx-auto items-center justify-between">
                <span className="text-[11px] text-slate-400 truncate pl-3 font-semibold">https://maurifood.mr/join?ref=MF-MARIEM-500</span>
                <button
                  onClick={copyReferralCode}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 text-slate-950 font-black text-[10px] uppercase rounded-xl hover:bg-emerald-600 transition-all cursor-pointer shadow-md"
                >
                  {copiedReferral ? <Check size={12} /> : <Copy size={12} />}
                  {copiedReferral ? 'Copié !' : 'Copier'}
                </button>
              </div>

              {/* simulated stats */}
              <div className="mt-8 pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase block">Invitations</span>
                  <span className="text-base font-black text-white mt-1 block flex items-center justify-center gap-1"><Users size={14} className="text-emerald-400" /> 3 amis</span>
                </div>
                <div className="text-center">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase block">En attente</span>
                  <span className="text-base font-black text-slate-400 mt-1 block">1 ami</span>
                </div>
                <div className="text-center">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase block">Gains cumulés</span>
                  <span className="text-base font-black text-emerald-400 mt-1 block flex items-center justify-center gap-1"><Coins size={14} className="text-amber-400" /> 1 500 MRU</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: INVESTOR PITCH PANEL */}
        {activeTab === 'investor' && (
          <div className="space-y-6">
            
            {/* TAM / SAM / SOM Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-[#0e1629] border border-slate-800 rounded-3xl p-5 shadow-xl">
                <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider block">TAM (Total Addressable Market)</span>
                <span className="text-xl font-black text-white mt-1.5 block">40M USD</span>
                <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-relaxed">
                  Marché de la restauration et livraison dans les centres urbains mauritaniens.
                </p>
              </div>
              <div className="bg-[#0e1629] border border-slate-800 rounded-3xl p-5 shadow-xl">
                <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider block">SAM (Serviceable Market)</span>
                <span className="text-xl font-black text-emerald-400 mt-1.5 block">15M USD</span>
                <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-relaxed">
                  Ciblage de la population connectée de Nouakchott et Nouadhibou.
                </p>
              </div>
              <div className="bg-[#0e1629] border border-slate-800 rounded-3xl p-5 shadow-xl">
                <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider block">SOM (Obtainable Market)</span>
                <span className="text-xl font-black text-amber-400 mt-1.5 block">6,2M USD</span>
                <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-relaxed">
                  Objectif de 40% de part de marché sur les livraisons via Bankily/Masrvi.
                </p>
              </div>
            </div>

            {/* Slider Simulation Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              
              {/* Controls & Projection */}
              <div className="lg:col-span-3 bg-[#0e1629] border border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-6">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                    <TrendingUp size={16} className="text-emerald-400 animate-bounce" /> Simulateur de Croissance MauriFood
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 font-semibold">Faites glisser pour projeter l'expansion de la plateforme à 5 ans.</p>
                </div>

                {/* Slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs font-black text-white">
                    <span>Année Projetée</span>
                    <span className="text-emerald-400 text-sm">{simulatedYear}</span>
                  </div>
                  <input
                    type="range"
                    min="2026"
                    max="2030"
                    step="1"
                    value={simulatedYear}
                    onChange={(e) => setSimulatedYear(Number(e.target.value) as any)}
                    className="w-full accent-emerald-500 bg-slate-800 rounded-lg cursor-pointer h-1.5"
                  />
                  <div className="flex justify-between text-[9px] text-slate-500 font-bold">
                    <span>2026</span>
                    <span>2027</span>
                    <span>2028</span>
                    <span>2029</span>
                    <span>2030</span>
                  </div>
                </div>

                {/* Growth stats */}
                <div className="grid grid-cols-3 gap-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-850">
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold block uppercase">Restaurants</span>
                    <span className="text-sm font-black text-white mt-1 block">{investorData.restaurants}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold block uppercase">Commandes/jour</span>
                    <span className="text-sm font-black text-emerald-400 mt-1 block">{investorData.orders}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold block uppercase">Revenus CA</span>
                    <span className="text-sm font-black text-amber-400 mt-1 block">{investorData.revenue} MRU</span>
                  </div>
                </div>
              </div>

              {/* Interactive SVG map of Mauritania */}
              <div className="lg:col-span-2 bg-[#0e1629] border border-slate-800 rounded-3xl p-5 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-black text-white">Carte d'expansion</h4>
                  <p className="text-[9px] text-slate-500 mt-0.5 font-bold">Villes ouvertes à la livraison : {investorData.expansion.join(', ')}</p>
                </div>
                
                {/* SVG Mauritania Map Graphic */}
                <div className="h-44 w-full flex items-center justify-center relative mt-3 bg-slate-950/40 rounded-2xl border border-slate-850">
                  <svg viewBox="0 0 200 200" className="h-full max-w-[150px] text-slate-800" fill="currentColor">
                    {/* Mauritania shape (abstract block representation) */}
                    <path d="M50 40 L90 20 L150 50 L140 120 L90 180 L30 150 L20 100 L40 60 Z" className="text-slate-800/80 stroke-slate-700" strokeWidth="1" />
                    
                    {/* NKC node */}
                    <circle cx="35" cy="115" r="4" className={investorData.activeNodes.includes('NKC') ? 'text-emerald-400 fill-emerald-400 animate-pulse' : 'text-slate-650'} />
                    <text x="45" y="118" className="text-[7px] font-black text-slate-400" fill="currentColor">NKC</text>
                    
                    {/* NDB node */}
                    <circle cx="25" cy="70" r="4" className={investorData.activeNodes.includes('NDB') ? 'text-emerald-400 fill-emerald-400 animate-pulse' : 'text-slate-650'} />
                    <text x="35" y="73" className="text-[7px] font-black text-slate-400" fill="currentColor">NDB</text>

                    {/* RSO node */}
                    <circle cx="45" cy="148" r="4" className={investorData.activeNodes.includes('RSO') ? 'text-emerald-400 fill-emerald-400 animate-pulse' : 'text-slate-650'} />
                    <text x="55" y="151" className="text-[7px] font-black text-slate-400" fill="currentColor">RSO</text>

                    {/* ZRT node */}
                    <circle cx="95" cy="65" r="4" className={investorData.activeNodes.includes('ZRT') ? 'text-emerald-400 fill-emerald-400 animate-pulse' : 'text-slate-650'} />
                    
                    {/* DKR node */}
                    <circle cx="20" cy="175" r="4" className={investorData.activeNodes.includes('DKR') ? 'text-emerald-400 fill-emerald-400 animate-pulse' : 'text-slate-650'} />
                  </svg>
                  
                  {/* Pulsing indicator for NKC */}
                  {investorData.activeNodes.includes('NKC') && (
                    <div className="absolute top-[112px] left-[32px] w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
                  )}
                  {investorData.activeNodes.includes('NDB') && (
                    <div className="absolute top-[67px] left-[22px] w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};
