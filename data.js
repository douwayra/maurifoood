// Base de données simulée pour MauriFood (Nouakchott, Mauritanie)

const CATEGORIES = [
  { id: 'cuisine-mauri', name: 'Cuisine Mauritanienne', icon: '🍲', count: 12 },
  { id: 'grillades', name: 'Grillades', icon: '🥩', count: 8 },
  { id: 'fast-food', name: 'Fast-food', icon: '🍔', count: 15 },
  { id: 'pizzas', name: 'Pizzas', icon: '🍕', count: 9 },
  { id: 'sandwichs', name: 'Sandwichs', icon: '🥪', count: 11 },
  { id: 'desserts', name: 'Desserts', icon: '🍰', count: 6 },
  { id: 'boissons', name: 'Boissons', icon: '🍹', count: 10 }
];

const RESTAURANTS = [
  {
    id: 'tfeila-gastro',
    name: 'Tfeila Gastronomie',
    description: 'Le temple de la cuisine mauritanienne authentique et de la gastronomie sahélienne.',
    rating: 4.9,
    reviewsCount: 148,
    deliveryTime: '20-30',
    distance: 1.2,
    categoryIds: ['cuisine-mauri', 'grillades'],
    image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=600&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=1200&auto=format&fit=crop&q=80',
    menu: [
      {
        id: 'tf-dish1',
        name: 'Thieboudienne Poisson (Riz Rouge)',
        description: 'Le plat national mauritanien. Riz rouge mijoté au poisson frais (Thiof), carotte, manioc, chou et sauce épicée.',
        price: 220,
        image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=400&auto=format&fit=crop&q=80',
        category: 'cuisine-mauri',
        popular: true
      },
      {
        id: 'tf-dish2',
        name: 'Couscous au Chameau',
        description: 'Couscous de blé traditionnel servi avec une viande de chameau tendre mijotée aux légumes du désert.',
        price: 280,
        image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400&auto=format&fit=crop&q=80',
        category: 'cuisine-mauri',
        popular: true
      },
      {
        id: 'tf-dish3',
        name: 'Mafé au Boeuf',
        description: 'Mijoté de bœuf dans une sauce onctueuse à la pâte d\'arachide, servi avec du riz blanc brisé.',
        price: 200,
        image: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400&auto=format&fit=crop&q=80',
        category: 'cuisine-mauri',
        popular: false
      },
      {
        id: 'tf-dish4',
        name: 'Méchoui de Chameau (Portion)',
        description: 'Morceaux de bosse de chameau rôtis au four traditionnel, fondants à souhait, épices sahariennes.',
        price: 350,
        image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=80',
        category: 'grillades',
        popular: true
      }
    ]
  },
  {
    id: 'chez-marame-yahya',
    name: 'CHEZ MARAME YAHYA',
    description: 'Une adresse légendaire de Tevragh Zeina pour les saveurs authentiques, les Thieboudiennes royaux et les Atayas mousseux de Yahya.',
    rating: 4.9,
    reviewsCount: 172,
    deliveryTime: '15-25',
    distance: 1.1,
    categoryIds: ['cuisine-mauri', 'grillades', 'boissons'],
    image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=600&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=1200&auto=format&fit=crop&q=80',
    menu: [
      {
        id: 'cmy-dish1',
        name: 'Thieboudienne de Marame Yahya',
        description: 'Le célèbre riz rouge sénégalo-mauritanien mijoté au Thiof frais, légumes du jardin et sa farce persillée relevée.',
        price: 240,
        image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=400&auto=format&fit=crop&q=80',
        category: 'cuisine-mauri',
        popular: true
      },
      {
        id: 'cmy-dish2',
        name: 'Méchoui de Mouton de l\'Assaba',
        description: 'Morceaux de viande de mouton tendre rôtis lentement au four traditionnel, servis avec du riz épicé.',
        price: 380,
        image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&auto=format&fit=crop&q=80',
        category: 'grillades',
        popular: true
      },
      {
        id: 'cmy-dish3',
        name: 'Ataya Mousseux de Yahya',
        description: 'Le thé à la menthe mauritanien préparé avec soin, servi chaud avec ses trois mousses rituelles.',
        price: 60,
        image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&auto=format&fit=crop&q=80',
        category: 'boissons',
        popular: false
      }
    ]
  },
  {
    id: 'chinguetti-grill',
    name: 'Chinguetti Grill',
    description: 'Spécialiste des grillades au feu de bois et méchouis parfumés.',
    rating: 4.8,
    reviewsCount: 96,
    deliveryTime: '15-25',
    distance: 2.5,
    categoryIds: ['grillades'],
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&auto=format&fit=crop&q=80',
    menu: [
      {
        id: 'cg-dish1',
        name: 'Brochettes Tevragh Zeina (3 pièces)',
        description: 'Brochettes tendres de filet de bœuf ou de chameau grillées au charbon, servies avec des oignons marinés et frites.',
        price: 180,
        image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&auto=format&fit=crop&q=80',
        category: 'grillades',
        popular: true
      },
      {
        id: 'cg-dish2',
        name: 'Demi Poulet Braisé',
        description: 'Poulet mariné au citron et moutarde locale, grillé au charbon de bois. Tendre à l\'intérieur, croustillant à l\'extérieur.',
        price: 240,
        image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&auto=format&fit=crop&q=80',
        category: 'grillades',
        popular: true
      },
      {
        id: 'cg-dish3',
        name: 'Méchoui d\'Agneau Mauri',
        description: 'Gigot d\'agneau rôti lentement façon nomade, assaisonné de gros sel et poivre noir.',
        price: 320,
        image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=80',
        category: 'grillades',
        popular: false
      }
    ]
  },
  {
    id: 'el-medina-burger',
    name: 'El Medina Burger & Fast-Food',
    description: 'Burgers gourmets et frites maison avec une touche locale unique.',
    rating: 4.6,
    reviewsCount: 210,
    deliveryTime: '10-20',
    distance: 0.8,
    categoryIds: ['fast-food', 'sandwichs'],
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&auto=format&fit=crop&q=80',
    menu: [
      {
        id: 'em-dish1',
        name: 'Sahara Burger Premium',
        description: 'Double steak de bœuf local, fromage mauritanien artisanal fondu, bacon de chameau croustillant, sauce aux dattes et oignons caramélisés.',
        price: 190,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80',
        category: 'fast-food',
        popular: true
      },
      {
        id: 'em-dish2',
        name: 'Crispy Poulet Burger',
        description: 'Filet de poulet croustillant mariné aux épices douces, cheddar, laitue, sauce mayonnaise épicée.',
        price: 160,
        image: 'https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=400&auto=format&fit=crop&q=80',
        category: 'fast-food',
        popular: true
      },
      {
        id: 'em-dish3',
        name: 'Le Classique MauriFood',
        description: 'Simple steak haché, cheddar fondant, cornichons, moutarde douce et ketchup dans un pain brioché moelleux.',
        price: 140,
        image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&auto=format&fit=crop&q=80',
        category: 'fast-food',
        popular: false
      }
    ]
  },
  {
    id: 'pizza-oasis',
    name: 'Pizza Sahara Oasis',
    description: 'Pizzas cuites au four de pierre avec des ingrédients frais locaux.',
    rating: 4.7,
    reviewsCount: 112,
    deliveryTime: '20-30',
    distance: 3.1,
    categoryIds: ['pizzas'],
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop&q=80',
    menu: [
      {
        id: 'po-dish1',
        name: 'Pizza Mauritanienne',
        description: 'Base tomate, fromage local du Sahel râpé, viande de chameau hachée assaisonnée, poivrons verts, olives noires et épices sahariennes.',
        price: 220,
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80',
        category: 'pizzas',
        popular: true
      },
      {
        id: 'po-dish2',
        name: 'Pizza Quatre Fromages du Désert',
        description: 'Base crème fraîche, fromage de chèvre d\'Adrar, fromage fondu de plaine, mozzarella et bleu.',
        price: 240,
        image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&auto=format&fit=crop&q=80',
        category: 'pizzas',
        popular: true
      },
      {
        id: 'po-dish3',
        name: 'Pizza Poulet Ksar',
        description: 'Base tomate, blanc de poulet grillé aux herbes, champignons frais, olives vertes, filet d\'huile d\'olive à l\'ail.',
        price: 210,
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&auto=format&fit=crop&q=80',
        category: 'pizzas',
        popular: false
      }
    ]
  },
  {
    id: 'sandwicherie-port',
    name: 'Sandwicherie du Port',
    description: 'Les meilleurs wraps et sandwichs chauds servis rapidement.',
    rating: 4.5,
    reviewsCount: 78,
    deliveryTime: '15-25',
    distance: 1.8,
    categoryIds: ['sandwichs'],
    image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=600&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=1200&auto=format&fit=crop&q=80',
    menu: [
      {
        id: 'sp-dish1',
        name: 'Chawarma Tevragh Zeina (Poulet)',
        description: 'Pain libanais garni de poulet mariné rôti à la broche, crème d\'ail (toum), salade de chou et frites.',
        price: 120,
        image: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=400&auto=format&fit=crop&q=80',
        category: 'sandwichs',
        popular: true
      },
      {
        id: 'sp-dish2',
        name: 'Sandwich Spécial Viande Hachée',
        description: 'Demi-baguette croustillante farcie de viande de bœuf hachée épicée, frites insérées à l\'intérieur, omelette fine, mayo et harissa.',
        price: 130,
        image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=80',
        category: 'sandwichs',
        popular: true
      },
      {
        id: 'sp-dish3',
        name: 'Wrap Falafel du Désert',
        description: 'Galette de blé garnie de boulettes de falafels croustillantes, sauce tahini, menthe fraîche d\'Atar et tranches de tomates.',
        price: 100,
        image: 'https://images.unsplash.com/photo-1547058886-af77d90d1054?w=400&auto=format&fit=crop&q=80',
        category: 'sandwichs',
        popular: false
      }
    ]
  },
  {
    id: 'palais-the-douceurs',
    name: 'Le Palais du Thé & Douceurs',
    description: 'Jus traditionnels pressés à froid, thé mauritanien et desserts faits maison.',
    rating: 4.9,
    reviewsCount: 165,
    deliveryTime: '10-20',
    distance: 0.5,
    categoryIds: ['desserts', 'boissons'],
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=1200&auto=format&fit=crop&q=80',
    menu: [
      {
        id: 'pt-dish1',
        name: 'Jus de Bouye Artisanal (50cl)',
        description: 'Boisson locale onctueuse préparée à base de pain de singe (fruit du baobab) et de lait concentré sucré.',
        price: 80,
        image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&auto=format&fit=crop&q=80',
        category: 'boissons',
        popular: true
      },
      {
        id: 'pt-dish2',
        name: 'Jus de Bissap Glacé (50cl)',
        description: 'Boisson rafraîchissante à base de fleurs d\'hibiscus rouge infusées, aromatisée à la menthe fraîche.',
        price: 70,
        image: 'https://images.unsplash.com/photo-1497534446932-c925b458314e?w=400&auto=format&fit=crop&q=80',
        category: 'boissons',
        popular: true
      },
      {
        id: 'pt-dish3',
        name: 'Assortiment de Dattes d\'Adrar Farcies',
        description: 'Dattes fraîches de qualité supérieure (Tijib) farcies d\'amandes croquantes, de noix et d\'éclats de fromage local.',
        price: 140,
        image: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400&auto=format&fit=crop&q=80',
        category: 'desserts',
        popular: true
      },
      {
        id: 'pt-dish4',
        name: 'Service Ataya Traditionnel (Livré Chaud)',
        description: 'La cérémonie du thé mauritanien à domicile. Trois verres préparés selon le rituel traditionnel (le premier amer comme la vie, le deuxième doux comme l\'amour, le troisième suave comme la mort), mousseux et chauds dans un thermos consigné.',
        price: 90,
        image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&auto=format&fit=crop&q=80',
        category: 'boissons',
        popular: true
      }
    ]
  }
];

const DISTRICTS = [
  { id: 'tevragh-zeina', name: 'Tevragh Zeina', deliveryFee: 40, deliveryTime: '15-25 min' },
  { id: 'ksar', name: 'Ksar', deliveryFee: 50, deliveryTime: '20-30 min' },
  { id: 'las-palmas', name: 'Las Palmas', deliveryFee: 45, deliveryTime: '15-30 min' },
  { id: 'arafat', name: 'Arafat', deliveryFee: 65, deliveryTime: '30-40 min' },
  { id: 'sebkha', name: 'Sebkha', deliveryFee: 60, deliveryTime: '25-35 min' },
  { id: 'dar-naim', name: 'Dar Naim', deliveryFee: 70, deliveryTime: '35-50 min' },
  { id: 'carrefour', name: 'Carrefour (Nouakchott Sud)', deliveryFee: 60, deliveryTime: '25-40 min' }
];

const DRIVERS = [
  { id: 'd-1', name: 'Ahmed Ould Babacar', phone: '+222 46 00 11 22', status: 'active', vehicle: 'Moto', rating: 4.9, activeDeliveries: 0 },
  { id: 'd-2', name: 'Mohamed Lemine', phone: '+222 36 88 77 66', status: 'active', vehicle: 'Moto', rating: 4.8, activeDeliveries: 0 },
  { id: 'd-3', name: 'Amadou Diallo', phone: '+222 26 44 55 99', status: 'active', vehicle: 'Tricycle', rating: 4.7, activeDeliveries: 0 },
  { id: 'd-4', name: 'Sidi Ould Mbarek', phone: '+222 47 33 22 11', status: 'active', vehicle: 'Voiture Citadine', rating: 4.8, activeDeliveries: 0 }
];

// Variable globale d'état pour la simulation en mémoire locale
const INITIAL_DEMO_STATE = {
  orders: [
    {
      id: "MF-8291",
      restaurantId: "chinguetti-grill",
      restaurantName: "Chinguetti Grill",
      items: [
        { id: "cg-dish1", name: "Brochettes Tevragh Zeina (3 pièces)", price: 180, quantity: 2 },
        { id: "cg-dish2", name: "Demi Poulet Braisé", price: 240, quantity: 1 }
      ],
      subtotal: 600,
      deliveryFee: 40,
      total: 640,
      district: "Tevragh Zeina",
      customerName: "Mariem Mint Ahmed",
      customerPhone: "+222 42 12 34 56",
      status: "delivered", // received, preparing, delivering, delivered
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2h ago
      driverId: "d-1",
      driverName: "Ahmed Ould Babacar",
      rating: 5
    },
    {
      id: "MF-9104",
      restaurantId: "tfeila-gastro",
      restaurantName: "Tfeila Gastronomie",
      items: [
        { id: "tf-dish1", name: "Thieboudienne Poisson (Riz Rouge)", price: 220, quantity: 1 },
        { id: "pt-dish1", name: "Jus de Bouye Artisanal (50cl)", price: 80, quantity: 2 }
      ],
      subtotal: 380,
      deliveryFee: 50,
      total: 430,
      district: "Ksar",
      customerName: "Ely Ould Mohamed",
      customerPhone: "+222 33 44 55 66",
      status: "preparing",
      createdAt: new Date(Date.now() - 900000).toISOString(), // 15 mins ago
      driverId: null,
      driverName: null
    }
  ],
  systemStats: {
    totalRevenue: 1070,
    totalOrdersCount: 2,
    partnerCount: 7,
    activeDriversCount: 4
  }
};
