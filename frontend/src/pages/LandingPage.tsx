import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Truck, ChefHat, Star, Clock, MapPin, 
  TrendingUp, DollarSign, Target, ArrowUpRight, Sparkles 
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

// Composant SVG pour le motif géométrique traditionnel mauritanien (Or discret)
const MauriPattern: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className = "", style }) => (
  <svg 
    className={`absolute pointer-events-none opacity-20 ${className}`} 
    style={style}
    width="200" 
    height="200" 
    viewBox="0 0 100 100" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path 
      d="M50 0 L100 50 L50 100 L0 50 Z" 
      stroke="#D4AF37" 
      strokeWidth="1.5" 
    />
    <path 
      d="M50 15 L85 50 L50 85 L15 50 Z" 
      stroke="#D4AF37" 
      strokeWidth="1" 
      strokeDasharray="2,2" 
    />
    <circle cx="50" cy="50" r="12" stroke="#D4AF37" strokeWidth="1.5" />
    <path d="M50 20 L50 80 M20 50 L80 50" stroke="#D4AF37" strokeWidth="1" />
    <polygon points="50,38 54,46 62,50 54,54 50,62 46,54 38,50 46,46" fill="#D4AF37" />
  </svg>
);

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [promoSlide, setPromoSlide] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Effet parallaxe souris sur le Hero
  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const x = (clientX - window.innerWidth / 2) / 60;
    const y = (clientY - window.innerHeight / 2) / 60;
    setMousePosition({ x, y });
  };

  // Rotation automatique du carrousel de promotions
  const promotions = [
    { id: 1, title: "-25% chez Chez Aminata", code: "AMINATA25", desc: "Sur le Thieboudienne Royal ce midi" },
    { id: 2, title: "Livraison Gratuite avec Bankily", code: "BANKILYFREE", desc: "Pour toute commande payée par Bankily" },
    { id: 3, title: "1 Offert pour 1 Acheté chez Tfeila", code: "TFEILATWO", desc: "Valable sur le Couscous de Chameau" }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setPromoSlide((prev) => (prev + 1) % promotions.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div 
      className="min-h-screen bg-mauri-sand text-slate-800 overflow-x-hidden selection:bg-mauri-green selection:text-white"
      onMouseMove={handleMouseMove}
    >
      {/* MOTIFS ARRIÈRE-PLAN DÉLICATS */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,102,51,0.06),rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_80%_50%,rgba(212,175,55,0.04),rgba(255,255,255,0))]" />

      {/* 1. NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer group">
            <div className="bg-mauri-green text-mauri-gold w-10 h-10 rounded-2xl flex items-center justify-center font-black text-lg shadow-md border border-mauri-gold/20 group-hover:scale-105 transition-all duration-300">
              🇲🇷
            </div>
            <div>
              <h1 className="font-extrabold text-lg text-slate-900 tracking-tight leading-none">MauriFood</h1>
              <span className="text-[9px] font-black text-mauri-green uppercase tracking-widest">Nouakchott</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-500">
            <a href="#concept" className="hover:text-slate-900 transition-colors">Le Concept</a>
            <a href="#restaurants" className="hover:text-slate-900 transition-colors">Restaurants</a>
            <a href="#map" className="hover:text-slate-900 transition-colors">Carte Direct</a>
            <a href="#investors" className="text-mauri-green hover:text-mauri-green-dark transition-colors flex items-center gap-1">
              Investisseurs <Sparkles size={14} className="animate-pulse" />
            </a>
          </div>

          <button 
            onClick={onGetStarted}
            className="relative px-6 py-2.5 bg-gradient-to-r from-mauri-green to-mauri-green-dark hover:from-mauri-green-dark hover:to-mauri-green text-white font-bold text-sm rounded-2xl shadow-md border border-mauri-gold/20 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer flex items-center gap-2 group"
          >
            Se connecter
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </nav>

      {/* 2. HERO SECTION */}
      <section className="relative pt-36 pb-20 px-6 max-w-7xl mx-auto min-h-screen flex flex-col justify-center">
        {/* Motifs mauritaniens flottants */}
        <MauriPattern className="top-24 left-10 animate-spin" style={{ animationDuration: '60s' }} />
        <MauriPattern className="bottom-20 right-10 opacity-15" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 z-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3 py-1 bg-mauri-green/10 border border-mauri-green/20 rounded-full text-xs font-bold text-mauri-green-dark"
            >
              <Sparkles size={14} className="text-mauri-gold" />
              Startup FoodTech N°1 en Mauritanie
            </motion.div>

            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-5xl md:text-7xl font-black tracking-tight leading-[1.05] text-slate-900"
            >
              Le futur de la <br />
              <span className="bg-gradient-to-r from-mauri-green via-mauri-green-dark to-mauri-gold bg-clip-text text-transparent">
                livraison
              </span> en Mauritanie.
            </motion.h2>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-slate-650 text-lg md:text-xl max-w-xl font-medium leading-relaxed"
            >
              Commandez vos spécialités préférées auprès des meilleurs chefs de Nouakchott. Suivi temps réel par GPS, paiement Bankily instantané et livraison éclair.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4 pt-4"
            >
              <button 
                onClick={onGetStarted}
                className="px-8 py-4 bg-gradient-to-r from-mauri-green to-mauri-green-dark text-white font-extrabold rounded-2xl shadow-lg shadow-mauri-green/15 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer flex items-center gap-2.5 group text-base"
              >
                Commencer l'expérience
                <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform" />
              </button>

              <a 
                href="#investors"
                className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-2xl border border-slate-200 shadow-xs transition-all flex items-center gap-2 text-base"
              >
                Pitch Investisseurs
              </a>
            </motion.div>
          </div>

          {/* Hero Image Container avec Effet de Profondeur */}
          <div className="lg:col-span-5 relative flex justify-center">
            {/* Dune Mesh Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-mauri-green/5 to-mauri-gold/10 rounded-[40px] blur-3xl" />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              style={{ 
                x: mousePosition.x * 0.8, 
                y: mousePosition.y * 0.8,
                rotateX: mousePosition.y * -0.2,
                rotateY: mousePosition.x * 0.2
              }}
              className="relative w-full max-w-[400px] aspect-square rounded-[40px] overflow-hidden border border-slate-200 shadow-xl shadow-slate-200/60 group"
            >
              <img 
                src="/maurifood_hero_bg.png" 
                alt="Mauritanian Cuisine" 
                className="w-full h-full object-cover scale-[1.02] group-hover:scale-[1.08] transition-transform duration-700" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60" />
              
              {/* Carte Flottante de Commande Prête */}
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/90 backdrop-blur-md rounded-2xl border border-white/50 flex items-center gap-3 shadow-xl">
                <div className="p-2.5 bg-mauri-green text-mauri-gold rounded-xl">
                  <ChefHat size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 leading-none">Thieboudienne d'Aminata</h4>
                  <span className="text-[10px] text-slate-500 font-semibold mt-1.5 block">Préparation en cuisine...</span>
                </div>
                <div className="ml-auto text-xs font-black text-mauri-green bg-mauri-green/10 px-2 py-1 rounded-lg">
                  Livré chaud
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. STATS SECTION (Compteurs animés au scroll) */}
      <section className="py-20 bg-white border-y border-slate-100 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "+100", label: "Restaurants Partenaires", desc: "Des meilleures adresses" },
              { value: "+5000", label: "Clients Actifs", desc: "Nouakchott & Ksar" },
              { value: "+300", label: "Livraisons / Jour", desc: "En moins de 25 minutes" },
              { value: "98%", label: "Satisfaction", desc: "Service client 24h/7" }
            ].map((stat, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="text-center space-y-1 group"
              >
                <div className="text-4xl md:text-5xl font-black bg-gradient-to-r from-mauri-green to-slate-900 bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
                  {stat.value}
                </div>
                <div className="text-sm font-bold text-slate-800">{stat.label}</div>
                <div className="text-xs text-slate-500 font-medium">{stat.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. COMMENT ÇA MARCHE */}
      <section id="concept" className="py-24 px-6 max-w-7xl mx-auto relative">
        <div className="text-center space-y-4 mb-16">
          <span className="text-xs font-black uppercase tracking-widest text-mauri-green">Processus Ultra Fluide</span>
          <h3 className="text-3xl md:text-4xl font-extrabold text-slate-900">Comment fonctionne MauriFood ?</h3>
          <p className="text-sm text-slate-550 max-w-md mx-auto">
            Une interface intuitive conçue pour simplifier vos commandes en 4 étapes simples.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            { 
              step: "Étape 1", 
              title: "Choisissez un restaurant", 
              desc: "Parcourez les menus des meilleurs restaurants mauritaniens de la capitale.",
              icon: <ChefHat size={24} />
            },
            { 
              step: "Étape 2", 
              title: "Passez votre commande", 
              desc: "Payez en un clic via Bankily ou Masrivi en toute sécurité sur notre Pin Pad.",
              icon: <Sparkles size={24} />
            },
            { 
              step: "Étape 3", 
              title: "Suivi temps réel", 
              desc: "Visualisez la moto du livreur se déplacer sur la carte en direction de chez vous.",
              icon: <Truck size={24} />
            },
            { 
              step: "Étape 4", 
              title: "Recevez votre repas", 
              desc: "Votre plat favori arrive chaud, scellé et prêt à être dégusté avec Ataya.",
              icon: <MapPin size={24} />
            }
          ].map((item, idx) => (
            <motion.div 
              key={idx}
              onHoverStart={() => setActiveStep(idx)}
              className={`p-6 rounded-3xl border transition-all duration-300 cursor-pointer relative overflow-hidden group ${
                activeStep === idx 
                  ? 'bg-white border-mauri-gold shadow-xl shadow-slate-200/60' 
                  : 'bg-white/50 border-slate-200/80 hover:border-slate-350'
              }`}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-mauri-gold/5 to-transparent rounded-bl-[100px] pointer-events-none" />
              
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all ${
                activeStep === idx ? 'bg-mauri-green text-mauri-gold' : 'bg-slate-100 text-slate-500'
              }`}>
                {item.icon}
              </div>

              <span className="text-[10px] font-black uppercase text-mauri-gold tracking-widest">{item.step}</span>
              <h4 className="text-base font-bold text-slate-900 mt-1 mb-2 group-hover:text-mauri-green transition-colors">
                {item.title}
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. RESTAURANTS SHOWCASE (Cartes interactives 3D) */}
      <section id="restaurants" className="py-24 bg-white border-y border-slate-100 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-16 gap-4">
            <div className="space-y-3">
              <span className="text-xs font-black uppercase tracking-widest text-mauri-gold">Sélection Premium</span>
              <h3 className="text-3xl md:text-4xl font-extrabold text-slate-900">Restaurants Vedettes</h3>
            </div>
            <button 
              onClick={onGetStarted}
              className="text-xs font-bold text-mauri-green hover:text-mauri-gold transition-colors flex items-center gap-1 cursor-pointer"
            >
              Voir tous les restaurants ({7}) <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Chez Aminata",
                image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=600&auto=format&fit=crop&q=80",
                desc: "L'adresse légendaire de Tevragh Zeina pour les Thieboudiennes royaux.",
                rating: "4.9",
                time: "15-25 min",
                menu: ["Thieboudienne Poisson", "Ataya Mousseux", "Méchoui de Mouton"]
              },
              {
                name: "Tfeila Gastronomie",
                image: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600&auto=format&fit=crop&q=80",
                desc: "Le temple de la cuisine saharienne authentique et du Couscous de Chameau.",
                rating: "4.9",
                time: "20-30 min",
                menu: ["Couscous au Chameau", "Mafé au Boeuf", "Méchoui de Chameau"]
              },
              {
                name: "Sahara Oasis & Pizza",
                image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80",
                desc: "Des pizzas cuites au four de pierre avec viande hachée de chameau.",
                rating: "4.7",
                time: "20-30 min",
                menu: ["Pizza Mauritanienne", "Sahara Burger", "Jus de Bouye"]
              }
            ].map((resto, idx) => (
              <motion.div 
                key={idx}
                whileHover={{ y: -8 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-3xl overflow-hidden border border-slate-100 hover:border-mauri-gold/40 shadow-lg hover:shadow-xl flex flex-col justify-between group"
              >
                {/* Photo Plein Écran */}
                <div className="relative h-48 overflow-hidden bg-slate-50">
                  <img 
                    src={resto.image} 
                    alt={resto.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 to-transparent" />
                  
                  {/* Badge Note */}
                  <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-2.5 py-1.5 rounded-xl shadow-md flex items-center gap-1 text-xs font-black text-mauri-green">
                    <Star size={12} fill="#006633" stroke="none" />
                    {resto.rating}
                  </div>
                </div>

                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h4 className="text-lg font-black text-slate-800 group-hover:text-mauri-green transition-colors">
                      {resto.name}
                    </h4>
                    <p className="text-xs text-slate-550 leading-relaxed font-medium">
                      {resto.desc}
                    </p>
                  </div>

                  {/* Menu Preview */}
                  <div className="py-3 border-y border-slate-100 flex flex-wrap gap-1.5">
                    {resto.menu.map((item, i) => (
                      <span key={i} className="text-[10px] font-bold bg-slate-50 text-slate-650 px-2.5 py-1 rounded-lg border border-slate-100">
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock size={14} className="text-mauri-green" /> {resto.time}
                    </span>
                    <span className="text-[10px] uppercase font-black tracking-wider text-mauri-green bg-mauri-green/10 px-2 py-0.5 rounded-lg">
                      Populaire
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. MAP INTERACTIVE SECTION (Simulation GPS de Livreur) */}
      <section id="map" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-black uppercase tracking-widest text-mauri-green">Cartographie Temps Réel</span>
            <h3 className="text-3xl md:text-4xl font-extrabold text-slate-900">Suivi GPS Intelligent</h3>
            <p className="text-slate-550 text-sm leading-relaxed font-medium">
              Observez la puissance de notre système de dispatching. Les livreurs sont assignés automatiquement et suivis par WebSocket avec une précision centimétrique sur la carte de Nouakchott.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-xs font-bold text-slate-650 bg-white p-3 rounded-2xl border border-slate-150 shadow-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                <span className="text-slate-700">Zone de livraison active : Tevragh Zeina, Sebkha, Ksar</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-slate-650 bg-white p-3 rounded-2xl border border-slate-150 shadow-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-mauri-gold animate-ping shrink-0" />
                <span className="text-slate-700">Temps de dispatch moyen : 45 secondes</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {/* Carte Vectorielle Stylisée (Light paper theme) avec Moto en Mouvement */}
            <div className="relative w-full aspect-[4/3] bg-[#f4f1e6] rounded-[32px] border border-slate-200/80 overflow-hidden shadow-xl">
              <div className="absolute inset-0 bg-[radial-gradient(#e5e1d5_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-40" />
              
              {/* Grid Lines représentant les rues */}
              <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                {/* Rues en Blanc */}
                <path 
                  d="M50 100 L150 80 L350 120 L480 180 L520 280 L400 350 L200 320 L50 250 Z" 
                  fill="none" 
                  stroke="#ffffff" 
                  strokeWidth="8" 
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="opacity-95"
                />
                <path 
                  id="delivery-route"
                  d="M50 100 L150 80 L350 120 L480 180 L520 280 L400 350 L200 320" 
                  fill="none" 
                  stroke="#006633" 
                  strokeWidth="3.5" 
                  strokeDasharray="5,5"
                  strokeLinecap="round"
                  className="opacity-70"
                />

                {/* Pins Restaurants (Mauri Green) */}
                <g transform="translate(50, 100)">
                  <circle r="8" fill="#006633" className="animate-ping opacity-60" />
                  <circle r="5" fill="#006633" />
                  <text y="-12" textAnchor="middle" fill="#006633" className="text-[10px] font-extrabold font-sans">Tfeila Gastro</text>
                </g>

                <g transform="translate(350, 120)">
                  <circle r="8" fill="#006633" className="animate-ping opacity-60" />
                  <circle r="5" fill="#006633" />
                  <text y="-12" textAnchor="middle" fill="#006633" className="text-[10px] font-extrabold font-sans">Chez Aminata</text>
                </g>

                {/* Pin Client (Or) */}
                <g transform="translate(200, 320)">
                  <circle r="12" fill="#D4AF37" className="animate-ping opacity-40" />
                  <circle r="6" fill="#D4AF37" />
                  <text y="20" textAnchor="middle" fill="#006633" className="text-[10px] font-black font-sans">Client (Mariem)</text>
                </g>

                {/* Moto Livreur animée le long du tracé */}
                <motion.g
                  animate={{
                    x: [50, 150, 350, 480, 520, 400, 200],
                    y: [100, 80, 120, 180, 280, 350, 320]
                  }}
                  transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <circle r="14" fill="#006633" className="shadow-lg" />
                  <path d="M-6,-4 L6,0 L-6,4 Z" fill="#D4AF37" />
                  <circle r="6" fill="#fff" className="animate-ping opacity-60" />
                </motion.g>
              </svg>

              {/* HUD Infos de livraison */}
              <div className="absolute top-6 left-6 p-4 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/50 space-y-1.5 shadow-md">
                <div className="text-[10px] uppercase tracking-wider font-extrabold text-mauri-green">
                  Simulation Dispatcher
                </div>
                <div className="flex items-center gap-2 text-xs font-black text-slate-800">
                  <Truck size={14} className="text-mauri-green" />
                  <span>Motard Ahmed (+222 46...)</span>
                </div>
                <div className="text-[10px] text-slate-550 font-bold">
                  Statut : En livraison vers Tevragh Zeina
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PROMOTIONS SECTION (Slider Automatique) */}
      <section className="py-20 bg-white border-y border-slate-100 px-6 relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <span className="text-xs font-black uppercase tracking-widest text-mauri-gold">Offres du Jour</span>
          
          <div className="mt-8 min-h-[160px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {promotions.map((promo, idx) => idx === promoSlide && (
                <motion.div 
                  key={promo.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-4"
                >
                  <h4 className="text-2xl md:text-3xl font-black text-slate-900">{promo.title}</h4>
                  <p className="text-sm text-slate-550 font-medium">{promo.desc}</p>
                  
                  {/* Code Promo badge */}
                  <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200/60 rounded-2xl p-2.5 pl-4 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Code :</span>
                    <span className="text-sm font-black text-mauri-green tracking-widest bg-mauri-green/10 px-3 py-1 rounded-xl">
                      {promo.code}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Dots Indicator */}
          <div className="flex items-center justify-center gap-2 mt-8">
            {promotions.map((_, idx) => (
              <button 
                key={idx}
                onClick={() => setPromoSlide(idx)}
                className={`w-2 h-2 rounded-full transition-all ${
                  promoSlide === idx ? 'bg-mauri-green w-6' : 'bg-slate-200 hover:bg-slate-350'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS SECTION */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <span className="text-xs font-black uppercase tracking-widest text-mauri-green">Avis Clients</span>
          <h3 className="text-3xl md:text-4xl font-extrabold text-slate-900">Ils adorent MauriFood</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Mariem Mint Ahmed",
              role: "Cliente Démo (Tevragh Zeina)",
              comment: "Le Thieboudienne arrive toujours ultra chaud ! Le paiement par Bankily avec le Pin Pad virtuel est super fluide. C'est magique de voir la moto avancer sur la carte.",
              rating: 5
            },
            {
              name: "Yahya Ould Oumar",
              role: "Directeur de Restaurant",
              comment: "MauriFood a propulsé notre chiffre d'affaires. L'intégration des commandes et la gestion de la cuisine sur le Dashboard Resto nous fait gagner un temps précieux au quotidien.",
              rating: 5
            },
            {
              name: "Ely Ould Mohamed",
              role: "Gourmet Nouakchottois",
              comment: "Une appli digne des plus grands services mondiaux. Les livreurs sont polis, rapides et le service est extrêmement fiable. Recommandé à 100%.",
              rating: 5
            }
          ].map((testi, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ rotate: idx % 2 === 0 ? 1 : -1, y: -4 }}
              className="bg-white p-8 rounded-3xl border border-slate-100 hover:border-mauri-green/35 flex flex-col justify-between transition-all shadow-md hover:shadow-lg"
            >
              <div className="space-y-4">
                <div className="flex gap-0.5 text-mauri-gold">
                  {Array(testi.rating).fill(0).map((_, i) => <Star key={i} size={14} fill="#D4AF37" stroke="none" />)}
                </div>
                <p className="text-slate-650 text-sm leading-relaxed italic font-medium">
                  "{testi.comment}"
                </p>
              </div>

              <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-100">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-mauri-green to-mauri-gold flex items-center justify-center font-bold text-xs text-white">
                  {testi.name[0]}
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-800 leading-none">{testi.name}</h5>
                  <span className="text-[10px] text-slate-450 font-bold mt-1.5 block">{testi.role}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 9. INVESTOR SECTION (Pitch Investisseur) */}
      <section id="investors" className="py-24 bg-white border-t border-slate-150 px-6 relative overflow-hidden">
        <MauriPattern className="top-10 right-10 animate-pulse" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(0,102,51,0.04),transparent)]" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center space-y-4 mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-mauri-gold flex items-center justify-center gap-1.5">
              <TrendingUp size={14} className="text-mauri-green" /> Section Investisseurs & Scalabilité
            </span>
            <h3 className="text-3xl md:text-5xl font-black text-slate-900">Opportunité de Marché</h3>
            <p className="text-slate-550 text-sm max-w-md mx-auto leading-relaxed">
              MauriFood structure le premier réseau logistique digital de Mauritanie. Un business model scalable conçu pour dominer le Sahel.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* TAM & Expansion */}
            <div className="bg-slate-50/50 p-8 rounded-3xl border border-slate-200 shadow-xs hover:border-slate-350 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-mauri-green/10 text-mauri-green rounded-xl flex items-center justify-center">
                  <Target size={24} />
                </div>
                <h4 className="text-lg font-black text-slate-900">Marché Adressable (TAM)</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Nouakchott représente plus de 1.4 million d'habitants. Expansion imminente planifiée vers **Nouadhibou** au Q3 2026.
                </p>
              </div>

              {/* Progress Bar Expansion */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-black text-slate-450 uppercase tracking-wide">
                  <span>Pénétration Nouakchott</span>
                  <span className="text-mauri-green">70% Ciblé</span>
                </div>
                <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-mauri-green to-mauri-gold h-full rounded-full" style={{ width: '45%' }} />
                </div>
              </div>
            </div>

            {/* Business Model */}
            <div className="bg-slate-50/50 p-8 rounded-3xl border border-slate-200 shadow-xs hover:border-slate-350 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-mauri-gold/10 text-mauri-gold rounded-xl flex items-center justify-center">
                  <DollarSign size={24} />
                </div>
                <h4 className="text-lg font-black text-slate-900">Modèle de Revenus</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Commission moyenne de **20%** sur chaque panier + frais de livraison dynamiques par quartier + abonnements restaurants premium.
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 text-center shadow-xs">
                <span className="text-[10px] text-slate-450 font-extrabold uppercase leading-none block">Revenu Moyen / Commande</span>
                <span className="text-xl font-black text-slate-800 mt-1 block">50 MRU (Net)</span>
              </div>
            </div>

            {/* Growth & KPI projections */}
            <div className="bg-slate-50/50 p-8 rounded-3xl border border-slate-200 shadow-xs hover:border-slate-350 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center">
                  <TrendingUp size={24} />
                </div>
                <h4 className="text-lg font-black text-slate-900">Croissance Projetée</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Objectif d'expansion nationale avec une rentabilité opérationnelle projetée sous 14 mois de commercialisation.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-3 rounded-xl border border-slate-200 text-center shadow-xs">
                  <span className="text-[9px] text-slate-450 font-bold block">MRR Q4</span>
                  <span className="text-sm font-black text-emerald-600 mt-0.5 block">+15,000 $</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-200 text-center shadow-xs">
                  <span className="text-[9px] text-slate-450 font-bold block">EBITDA An 2</span>
                  <span className="text-sm font-black text-emerald-600 mt-0.5 block">24%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. CALL TO ACTION FOOTER */}
      <section className="py-24 bg-gradient-to-t from-white to-mauri-sand border-t border-slate-100 text-center px-6 relative">
        <div className="max-w-3xl mx-auto space-y-6">
          <h3 className="text-3xl md:text-5xl font-black text-slate-900">Rejoignez l'aventure MauriFood.</h3>
          <p className="text-slate-550 text-sm max-w-md mx-auto leading-relaxed">
            Que vous soyez client gourmet, restaurateur passionné ou futur investisseur, prenons ensemble la route du futur.
          </p>

          <div className="flex justify-center pt-4">
            <button 
              onClick={onGetStarted}
              className="px-8 py-4 bg-gradient-to-r from-mauri-green to-mauri-green-dark text-white font-extrabold text-base rounded-2xl shadow-lg shadow-mauri-green/15 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer flex items-center gap-2"
            >
              Commencer l'expérience <ArrowRight size={18} />
            </button>
          </div>

          <div className="text-[10px] text-slate-400 pt-16 font-bold">
            © 2026 MauriFood Inc. Tous droits réservés. Construit avec ❤️ pour la Mauritanie.
          </div>
        </div>
      </section>
    </div>
  );
};
