import React, { useState, useEffect } from 'react';
import { ChevronLeft, Star, Clock, MapPin, Plus, Sparkles, Check, Loader2 } from 'lucide-react';
import api from '../api';
import { useCart } from '../context/CartContext';
import type { Restaurant, MenuItem } from '../types';

interface RestaurantDetailProps {
  slug: string;
  onBackToHome: () => void;
}

export const RestaurantDetail: React.FC<RestaurantDetailProps> = ({ slug, onBackToHome }) => {
  const { addToCart, items } = useCart();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [addedItemIds, setAddedItemIds] = useState<number[]>([]);

  useEffect(() => {
    const fetchRestaurantDetails = async () => {
      try {
        const res = await api.get(`/restaurants/${slug}/menu`);
        setRestaurant(res.data);
        setMenuItems(res.data.menu_items || []);
      } catch (err) {
        console.error('Erreur chargement détails resto :', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurantDetails();
  }, [slug]);

  const categories = ['all', ...Array.from(new Set(menuItems.map((item) => item.category)))];

  const filteredMenuItems = selectedCategory === 'all' 
    ? menuItems 
    : menuItems.filter((item) => item.category === selectedCategory);

  const handleAddToCart = (item: MenuItem) => {
    if (!restaurant) return;
    addToCart(item, restaurant);
    
    setAddedItemIds((prev) => [...prev, item.id]);
    setTimeout(() => {
      setAddedItemIds((prev) => prev.filter((id) => id !== item.id));
    }, 1500);
  };

  const getQuantityInCart = (itemId: number) => {
    return items.find((i) => i.id === itemId)?.quantity || 0;
  };

  // Calculer l'estimation intelligente
  const getDeliveryEstimation = () => {
    if (!restaurant) return { time: 25, traffic: 'Faible 🟢' };
    const baseTime = Math.round(restaurant.distance * 6 + 10);
    let traffic = 'Faible 🟢';
    if (restaurant.distance > 2) {
      traffic = 'Modéré 🟡';
    } else if (restaurant.distance > 4) {
      traffic = 'Dense 🔴';
    }
    return { time: baseTime, traffic };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070a13] flex flex-col items-center justify-center p-6 text-slate-400">
        <Loader2 className="animate-spin h-10 w-10 text-emerald-400 mb-4" />
        <p className="font-semibold text-xs text-slate-350">Chargement de la carte des plats...</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-[#070a13] flex flex-col items-center justify-center p-6 text-center text-slate-500">
        <h2 className="text-lg font-bold text-white">Restaurant non trouvé</h2>
        <button onClick={onBackToHome} className="mt-4 bg-emerald-500 text-slate-950 px-6 py-2.5 rounded-full font-bold text-xs cursor-pointer">
          Retour à l'accueil
        </button>
      </div>
    );
  }

  const { time, traffic } = getDeliveryEstimation();

  return (
    <div className="min-h-screen pb-28 bg-[#070a13]">
      {/* Cover Banner */}
      <div className="relative h-56 md:h-72 bg-slate-950 overflow-hidden">
        <img
          src={restaurant.cover_image}
          alt={restaurant.name}
          className="w-full h-full object-cover opacity-45"
        />
        {/* Back button */}
        <button
          onClick={onBackToHome}
          className="absolute top-6 left-6 bg-slate-900/90 backdrop-blur-md hover:bg-slate-800 text-white p-2.5 rounded-2xl border border-slate-800 shadow-xl transition-all flex items-center justify-center hover:scale-105 z-10 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      </div>

      {/* Restaurant Header Information */}
      <div className="max-w-4xl mx-auto px-4 -mt-16 relative z-10">
        <div className="bg-slate-900/90 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-2xl border border-slate-800/80 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-2xl md:text-3xl font-black text-white">{restaurant.name}</h1>
              <p className="text-slate-400 text-xs md:text-sm leading-relaxed">{restaurant.description}</p>
            </div>
            <div className="flex items-center gap-1.5 self-start bg-amber-500/10 border border-amber-500/25 text-amber-400 px-3.5 py-2 rounded-2xl font-black text-xs shrink-0">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>{restaurant.rating}</span>
              <span className="text-slate-500 font-bold">({restaurant.reviews_count} avis)</span>
            </div>
          </div>

          {/* Delivery Smart Estimation */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-800/80 text-xs font-bold text-slate-350">
            <div className="flex flex-col gap-1 bg-[#070a13]/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-[9px] text-slate-500 uppercase">Distance</span>
              <span className="text-white flex items-center gap-1"><MapPin size={13} className="text-emerald-400" /> {restaurant.distance} km</span>
            </div>
            <div className="flex flex-col gap-1 bg-[#070a13]/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-[9px] text-slate-500 uppercase">Temps estimé</span>
              <span className="text-white flex items-center gap-1"><Clock size={13} className="text-emerald-400" /> {time} mins</span>
            </div>
            <div className="flex flex-col gap-1 bg-[#070a13]/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-[9px] text-slate-500 uppercase">Densité Trafic</span>
              <span className="text-white">{traffic}</span>
            </div>
            <div className="flex flex-col gap-1 bg-[#070a13]/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-[9px] text-slate-500 uppercase">Logistique</span>
              <span className="text-emerald-400 flex items-center gap-0.5"><Sparkles size={11} className="text-amber-400 animate-pulse" /> Dispatch IA</span>
            </div>
          </div>
        </div>
      </div>

      {/* Menu & Categories */}
      <div className="max-w-4xl mx-auto px-4 mt-8 flex flex-col md:flex-row gap-8">
        
        {/* Left Column - Category Selector */}
        <div className="md:w-1/4 shrink-0 self-start md:sticky md:top-24 space-y-3">
          <h3 className="text-[10px] font-black text-slate-550 uppercase tracking-widest pl-2">La Carte</h3>
          <div className="flex flex-row md:flex-col gap-1.5 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-left px-4 py-3 rounded-2xl text-xs font-black capitalize transition-all shrink-0 w-auto md:w-full border cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-500 text-slate-950 border-transparent shadow-[0_0_12px_rgba(16,185,129,0.15)]'
                    : 'bg-slate-900 text-slate-400 border-slate-850 hover:text-white'
                }`}
              >
                {cat === 'all' ? 'Tout le Menu' : cat.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Right Column - Menu Dishes Grid */}
        <div className="flex-1 space-y-6">
          <h2 className="text-sm font-black text-white uppercase tracking-wider">
            {selectedCategory === 'all' ? 'Tous les Plats' : selectedCategory.replace('-', ' ')}
          </h2>

          <div className="grid grid-cols-1 gap-4.5">
            {filteredMenuItems.map((item) => {
              const qtyInCart = getQuantityInCart(item.id);
              const isAdded = addedItemIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  className={`bg-slate-900 rounded-[20px] border p-4 flex gap-4 md:gap-6 shadow-md transition-all ${
                    !item.available 
                      ? 'opacity-50 border-transparent bg-slate-950/20' 
                      : 'border-slate-800/80 hover:border-emerald-500/20 hover:shadow-xl'
                  }`}
                >
                  {/* Dish Thumbnail */}
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden bg-slate-950 shrink-0 relative">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    {item.popular && (
                      <span className="absolute top-1 left-1 bg-amber-400 text-slate-950 text-[8px] font-black px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm uppercase tracking-wide">
                        <Sparkles size={8} /> Popular
                      </span>
                    )}
                  </div>

                  {/* Dish Details */}
                  <div className="flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-start justify-between">
                        <h4 className="font-extrabold text-white text-xs md:text-sm leading-snug">
                          {item.name}
                        </h4>
                        <span className="font-black text-emerald-400 text-xs md:text-sm whitespace-nowrap pl-2">
                          {item.price} MRU
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        {!item.available ? (
                          <span className="text-[9px] font-black text-red-400 bg-red-950/20 px-2 py-0.5 rounded border border-red-900/30 uppercase tracking-wider">
                            Rupture
                          </span>
                        ) : (
                          qtyInCart > 0 && (
                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-2 py-0.5 rounded-lg">
                              Panier ({qtyInCart})
                            </span>
                          )
                        )}
                      </div>

                      {item.available && (
                        <button
                          onClick={() => handleAddToCart(item)}
                          disabled={isAdded}
                          className={`flex items-center gap-1 text-[10px] font-black px-3.5 py-2 rounded-xl transition-all shadow-md cursor-pointer ${
                            isAdded
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-slate-950 hover:scale-103'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check size={12} /> Ajouté !
                            </>
                          ) : (
                            <>
                              <Plus size={12} /> Ajouter
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
