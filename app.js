// Moteur d'application MauriFood - Gestion de l'état en direct et simulations

// --- 1. Gestion de l'état ---
let state = {};

function loadState() {
  const savedState = localStorage.getItem('maurifood_demo_state');
  if (savedState) {
    try {
      state = JSON.parse(savedState);
      if (!state || typeof state !== 'object' || !Array.isArray(state.orders) || !state.systemStats) {
        throw new Error("Structure de l'état invalide dans le localStorage");
      }
    } catch (e) {
      console.warn("localStorage corrompu ou obsolète, réinitialisation à l'état initial :", e);
      state = JSON.parse(JSON.stringify(INITIAL_DEMO_STATE));
      saveState();
    }
  } else {
    state = JSON.parse(JSON.stringify(INITIAL_DEMO_STATE));
    saveState();
  }
}

function saveState() {
  localStorage.setItem('maurifood_demo_state', JSON.stringify(state));
}

function resetDemoState() {
  state = JSON.parse(JSON.stringify(INITIAL_DEMO_STATE));
  saveState();
  showToast("Données réinitialisées aux valeurs par défaut !");
  updateAllViews();
  if (currentPortal === 'admin') renderAdminPortal();
}

// --- 2. Initialisation globale ---
let currentPortal = 'client';
let currentClientSubview = 'home';
let selectedRestaurantId = null;
let cart = {
  restaurantId: null,
  restaurantName: '',
  items: []
};
let activeRestaurantId = 'tfeila-gastro'; // Session restaurant par défaut
let activeDriverId = 'd-1'; // Session livreur par défaut
let mapAnimationInterval = null;
let currentTrackingOrderId = null;

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  
  // Remplir les sélecteurs de districts de Nouakchott
  initDistrictsSelectors();
  
  // Initialiser les filtres et listes du client
  renderCategories();
  renderRestaurantsGrid();
  
  // Remplir les sélecteurs de session pour le mode démo
  initSessionSelectors();
  
  // Démarrer la boucle de rafraîchissement d'interface
  updateAllViews();
  
  // Détecter si des commandes sont en attente au chargement
  updateBadgeIndicators();
});

// --- 3. Initialisation des composants UI ---
function initDistrictsSelectors() {
  const selector = document.getElementById('client-district-selector');
  selector.innerHTML = DISTRICTS.map(d => 
    `<option value="${d.id}">${d.name} (${d.deliveryFee} MRU)</option>`
  ).join('');
  updateDeliveryFee();
}

function initSessionSelectors() {
  // Sélecteur Restaurant
  const restSelector = document.getElementById('rest-portal-selector');
  restSelector.innerHTML = RESTAURANTS.map(r => 
    `<option value="${r.id}" ${r.id === activeRestaurantId ? 'selected' : ''}>Session : ${r.name}</option>`
  ).join('');

  // Sélecteur Livreur
  const driverSelector = document.getElementById('driver-portal-selector');
  driverSelector.innerHTML = DRIVERS.map(d => 
    `<option value="${d.id}" ${d.id === activeDriverId ? 'selected' : ''}>Session : ${d.name} (${d.vehicle})</option>`
  ).join('');
}

function updateDeliveryFee() {
  const districtId = document.getElementById('client-district-selector').value;
  const district = DISTRICTS.find(d => d.id === districtId);
  if (district) {
    document.getElementById('cart-delivery-fee').innerText = `${district.deliveryFee} MRU`;
    renderCart();
  }
}

// --- 4. Système de Navigation SPA ---
function switchPortal(portalName) {
  currentPortal = portalName;
  
  // Retirer la classe active de tous les onglets démo
  document.querySelectorAll('.demo-nav-link').forEach(link => {
    link.classList.remove('active');
  });
  
  // Ajouter la classe active à l'onglet sélectionné
  document.getElementById(`btn-portal-${portalName}`).classList.add('active');
  
  // Cacher toutes les sections de portails
  document.querySelectorAll('.portal-section').forEach(sec => {
    sec.classList.add('d-none');
  });
  
  // Afficher le portail actif
  document.getElementById(`portal-${portalName}`).classList.remove('class', 'd-none');
  
  // Masquer ou afficher le panier flottant selon le portail
  const floatBag = document.getElementById('floating-bag-btn');
  if (floatBag) {
    if (portalName === 'client') floatBag.classList.remove('d-none');
    else floatBag.classList.add('d-none');
  }

  // Effectuer les rendus spécifiques
  updateAllViews();
}

function updateAllViews() {
  updateBadgeIndicators();
  if (currentPortal === 'client') {
    renderRestaurantsGrid();
  } else if (currentPortal === 'restaurant') {
    renderRestaurantPortal();
  } else if (currentPortal === 'driver') {
    renderDriverPortal();
  } else if (currentPortal === 'admin') {
    renderAdminPortal();
  }
}

function updateBadgeIndicators() {
  // Commandes en attente de validation par le restaurant
  const pendingOrders = state.orders.filter(o => o.status === 'received' && o.restaurantId === activeRestaurantId).length;
  const badgeRest = document.getElementById('badge-restaurant-orders');
  if (pendingOrders > 0) {
    badgeRest.innerText = pendingOrders;
    badgeRest.classList.remove('d-none');
  } else {
    badgeRest.classList.add('d-none');
  }

  // Commandes prêtes pour livraison (disponibles pour le livreur)
  const readyOrders = state.orders.filter(o => o.status === 'preparing' && !o.driverId).length;
  const badgeDriver = document.getElementById('badge-driver-orders');
  if (readyOrders > 0) {
    badgeDriver.innerText = readyOrders;
    badgeDriver.classList.remove('d-none');
  } else {
    badgeDriver.classList.add('d-none');
  }

  // Alerte suivi client
  const activeClientOrder = state.orders.find(o => o.status !== 'delivered');
  const badgeClient = document.getElementById('badge-client-alert');
  if (activeClientOrder) {
    badgeClient.classList.remove('d-none');
    currentTrackingOrderId = activeClientOrder.id;
  } else {
    badgeClient.classList.add('d-none');
  }
}

// --- 5. Logique Côté Client (Home et Catégories) ---
let activeCategory = null;

function renderCategories() {
  const container = document.getElementById('categories-list');
  container.innerHTML = `
    <div class="category-card ${activeCategory === null ? 'active' : ''}" onclick="selectCategory(null)">
      <span class="category-icon">✨</span> Tous
    </div>
  ` + CATEGORIES.map(cat => `
    <div class="category-card ${activeCategory === cat.id ? 'active' : ''}" onclick="selectCategory('${cat.id}')">
      <span class="category-icon">${cat.icon}</span> ${cat.name}
    </div>
  `).join('');
}

function selectCategory(catId) {
  activeCategory = catId;
  renderCategories();
  renderRestaurantsGrid();
  
  // Ajuster le titre de section
  const sectionTitle = document.getElementById('restaurants-section-title');
  if (catId) {
    const cat = CATEGORIES.find(c => c.id === catId);
    sectionTitle.innerText = `Restaurants de la catégorie : ${cat.name}`;
  } else {
    sectionTitle.innerText = "Restaurants partenaires disponibles";
  }
}

function renderRestaurantsGrid() {
  const grid = document.getElementById('restaurants-grid');
  let filtered = RESTAURANTS;
  
  // Filtre par catégorie
  if (activeCategory) {
    filtered = RESTAURANTS.filter(r => r.categoryIds.includes(activeCategory));
  }
  
  // Filtre par recherche texte
  const searchVal = document.getElementById('main-search').value.toLowerCase().trim();
  if (searchVal !== '') {
    filtered = filtered.filter(r => 
      r.name.toLowerCase().includes(searchVal) || 
      r.description.toLowerCase().includes(searchVal) ||
      r.menu.some(m => m.name.toLowerCase().includes(searchVal))
    );
  }

  document.getElementById('restaurants-count').innerText = filtered.length;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="bi bi-search text-muted fs-1"></i>
        <p class="text-muted mt-2">Aucun restaurant trouvé pour votre recherche.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(r => `
    <div class="col-md-6 col-lg-4">
      <div class="restaurant-card" onclick="viewRestaurant('${r.id}')">
        <div class="restaurant-img-wrapper">
          <img src="${r.image}" class="restaurant-img" alt="${r.name}">
          <span class="restaurant-tag">${r.deliveryTime} min</span>
        </div>
        <div class="p-3">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h5 class="fw-bold mb-0 text-dark">${r.name}</h5>
            <span class="restaurant-badge-rating">
              <i class="bi bi-star-fill text-warning"></i> ${r.rating}
            </span>
          </div>
          <p class="text-muted small mb-3 text-truncate-2">${r.description}</p>
          <div class="d-flex justify-content-between align-items-center pt-2 border-top">
            <span class="restaurant-distance"><i class="bi bi-geo-alt"></i> ${r.distance} km</span>
            <button class="btn btn-sm btn-mauri-primary rounded-pill px-3">Commander</button>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

function filterRestaurants() {
  renderRestaurantsGrid();
}

function showClientHome() {
  document.getElementById('client-view-home').classList.remove('d-none');
  document.getElementById('client-view-restaurant-detail').classList.add('d-none');
  document.getElementById('client-view-tracking').classList.add('d-none');
  currentClientSubview = 'home';
}

// --- 6. Détails du Restaurant & Menu ---
function viewRestaurant(restaurantId) {
  selectedRestaurantId = restaurantId;
  const rest = RESTAURANTS.find(r => r.id === restaurantId);
  if (!rest) return;

  currentClientSubview = 'detail';
  document.getElementById('client-view-home').classList.add('d-none');
  document.getElementById('client-view-restaurant-detail').classList.remove('d-none');
  document.getElementById('client-view-tracking').classList.add('d-none');

  // Rendre l'entête
  const header = document.getElementById('restaurant-detail-header');
  header.innerHTML = `
    <div class="restaurant-cover" style="background-image: url('${rest.coverImage}');">
      <div class="restaurant-cover-info">
        <div class="d-flex align-items-center gap-2 mb-2">
          <span class="badge bg-mauri-gold text-dark fw-bold"><i class="bi bi-star-fill"></i> ${rest.rating} (${rest.reviewsCount} avis)</span>
          <span class="badge bg-white text-dark fw-bold"><i class="bi bi-clock"></i> ${rest.deliveryTime} min</span>
          <span class="badge bg-white text-dark fw-bold"><i class="bi bi-geo-alt"></i> ${rest.distance} km</span>
        </div>
        <h1 class="display-5 fw-extrabold mb-2 text-white">${rest.name}</h1>
        <p class="lead mb-0 opacity-90 text-light">${rest.description}</p>
      </div>
    </div>
  `;

  // Rendre les plats du menu
  const menuGrid = document.getElementById('restaurant-menu-grid');
  menuGrid.innerHTML = rest.menu.map(dish => `
    <div class="col-md-6">
      <div class="dish-card">
        <div>
          <img src="${dish.image}" class="dish-img" alt="${dish.name}">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h5 class="fw-bold mb-0">${dish.name}</h5>
            ${dish.popular ? `<span class="badge bg-mauri-gold text-dark fw-bold" style=\"font-size: 0.65rem\">Populaire</span>` : ''}
          </div>
          <p class="text-muted small mb-3">${dish.description}</p>
        </div>
        <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
          <span class="dish-price">${dish.price} MRU</span>
          <button class="btn btn-mauri-primary rounded-pill btn-sm px-3" onclick="addToCart('${dish.id}', '${rest.id}', '${rest.name}')">
            <i class="bi bi-plus-lg me-1"></i> Ajouter
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// --- 7. Gestion du Panier (Cart) ---
function toggleCart() {
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('show');
}

function addToCart(dishId, restaurantId, restaurantName) {
  // Si le panier contient des articles d'un autre restaurant, demander confirmation
  if (cart.restaurantId && cart.restaurantId !== restaurantId) {
    if (confirm("Votre panier contient déjà des plats d'un autre établissement. Voulez-vous le vider pour commander chez " + restaurantName + " ?")) {
      clearCart();
    } else {
      return;
    }
  }

  const rest = RESTAURANTS.find(r => r.id === restaurantId);
  const dish = rest.menu.find(d => d.id === dishId);
  if (!dish) return;

  // Initialiser les infos du resto dans le panier
  cart.restaurantId = restaurantId;
  cart.restaurantName = restaurantName;

  const existingItem = cart.items.find(item => item.id === dishId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.items.push({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      quantity: 1
    });
  }

  showToast(`${dish.name} ajouté au panier !`);
  renderCart();
  
  // Animation de secousse légère sur le bouton de panier
  const navCart = document.querySelector('.btn-mauri-primary');
  if (navCart) {
    navCart.style.transform = 'scale(1.1)';
    setTimeout(() => navCart.style.transform = 'none', 200);
  }
}

function clearCart() {
  cart = {
    restaurantId: null,
    restaurantName: '',
    items: []
  };
  renderCart();
}

function updateQuantity(itemId, change) {
  const item = cart.items.find(i => i.id === itemId);
  if (!item) return;

  item.quantity += change;
  if (item.quantity <= 0) {
    cart.items = cart.items.filter(i => i.id !== itemId);
  }

  if (cart.items.length === 0) {
    cart.restaurantId = null;
    cart.restaurantName = '';
  }

  renderCart();
}

// Déclaration de activeCategory pour éviter le bug ReferenceError de chargement
window.activeCategory = null;

function renderCart() {
  const container = document.getElementById('cartItemsContainer');
  const countBadge = document.getElementById('nav-cart-count');

  const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  countBadge.innerText = totalItems;

  // Mettre à jour le panier flottant s'il existe
  let floatBag = document.getElementById('floating-bag-btn');
  if (!floatBag && totalItems > 0) {
    // Créer dynamiquement le panier flottant
    floatBag = document.createElement('div');
    floatBag.id = 'floating-bag-btn';
    floatBag.className = 'floating-bag';
    floatBag.innerHTML = `<i class="bi bi-bag-fill fs-4"></i><span class="floating-bag-badge" id="float-badge">0</span>`;
    floatBag.onclick = toggleCart;
    document.body.appendChild(floatBag);
  }
  
  if (floatBag) {
    if (totalItems > 0 && currentPortal === 'client') {
      floatBag.classList.remove('d-none');
      document.getElementById('float-badge').innerText = totalItems;
    } else {
      floatBag.classList.add('d-none');
    }
  }

  if (cart.items.length === 0) {
    container.innerHTML = `
      <div class="text-center py-5">
        <i class="bi bi-cart-x text-muted" style="font-size: 3rem;"></i>
        <p class="text-muted mt-3">Votre panier est vide</p>
        <button class="btn btn-sm btn-outline-success rounded-pill mt-2" onclick="toggleCart()">Continuer mes achats</button>
      </div>
    `;
    document.getElementById('cart-subtotal').innerText = '0 MRU';
    document.getElementById('cart-total').innerText = '0 MRU';
    return;
  }

  // Rendu de la liste
  container.innerHTML = `
    <h6 class="fw-bold text-muted mb-3"><i class="bi bi-shop"></i> De : ${cart.restaurantName}</h6>
  ` + cart.items.map(item => `
    <div class="cart-item">
      <div class="me-2">
        <h6 class="fw-bold mb-1 small">${item.name}</h6>
        <span class="text-muted small">${item.price} MRU / u</span>
      </div>
      <div class="d-flex align-items-center gap-3">
        <span class="fw-bold text-mauri-green small">${item.price * item.quantity} MRU</span>
        <div class="quantity-control">
          <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
          <span class="fw-bold small">${item.quantity}</span>
          <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
        </div>
      </div>
    </div>
  `).join('');

  // Calculs financiers
  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const districtId = document.getElementById('client-district-selector').value;
  const district = DISTRICTS.find(d => d.id === districtId);
  const deliveryFee = district ? district.deliveryFee : 40;
  const total = subtotal + deliveryFee;

  document.getElementById('cart-subtotal').innerText = `${subtotal} MRU`;
  document.getElementById('cart-total').innerText = `${total} MRU`;
}

// --- 8. Validation de Commande ---
function processCheckout() {
  if (cart.items.length === 0) {
    alert("Votre panier est vide !");
    return;
  }

  const customerName = document.getElementById('checkout-customer-name').value.trim();
  const customerPhone = document.getElementById('checkout-customer-phone').value.trim();
  const districtId = document.getElementById('client-district-selector').value;
  const district = DISTRICTS.find(d => d.id === districtId);

  if (!customerName || !customerPhone) {
    alert("Veuillez remplir votre nom et numéro de téléphone pour la livraison.");
    return;
  }

  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = district ? district.deliveryFee : 40;
  const total = subtotal + deliveryFee;

  // Création de la commande
  const orderId = `MF-${Math.floor(1000 + Math.random() * 9000)}`;
  const newOrder = {
    id: orderId,
    restaurantId: cart.restaurantId,
    restaurantName: cart.restaurantName,
    items: [...cart.items],
    subtotal: subtotal,
    deliveryFee: deliveryFee,
    total: total,
    district: district ? district.name : 'Tevragh Zeina',
    customerName: customerName,
    customerPhone: customerPhone,
    status: 'received',
    createdAt: new Date().toISOString(),
    driverId: null,
    driverName: null
  };

  // Enregistrer la commande dans l'état global
  state.orders.push(newOrder);
  
  // Mettre à jour les statistiques de l'Admin
  state.systemStats.totalOrdersCount += 1;
  state.systemStats.totalRevenue += total;

  saveState();
  
  // Vider le panier
  clearCart();
  toggleCart();

  // Redirection vers le suivi de commande pour le client
  currentTrackingOrderId = orderId;
  showOrderTracking(orderId);
  
  // Notification démo
  showToast(`Commande ${orderId} validée avec succès !`);
  
  // Déclencher une alerte visuelle sur l'onglet Restaurant dans la barre démo
  setTimeout(() => {
    showToast(`🔔 Nouvelle commande ${orderId} reçue en cuisine chez ${newOrder.restaurantName} !`);
    updateAllViews();
  }, 1500);
}

function showOrderTracking(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;

  currentClientSubview = 'tracking';
  document.getElementById('client-view-home').classList.add('d-none');
  document.getElementById('client-view-restaurant-detail').classList.add('d-none');
  document.getElementById('client-view-tracking').classList.remove('d-none');

  document.getElementById('track-order-id').innerText = order.id;
  
  // Rendre le bon ETA
  const district = DISTRICTS.find(d => d.name === order.district);
  document.getElementById('track-eta').innerText = district ? district.deliveryTime : '20-30 min';

  renderTrackingSteps(order);
  initLiveMap(order);
}

function renderTrackingSteps(order) {
  // Gérer les classes actives et complétées sur la timeline de suivi
  const steps = ['received', 'preparing', 'delivering', 'delivered'];
  const currentIndex = steps.indexOf(order.status);

  steps.forEach((step, idx) => {
    const el = document.getElementById(`track-step-${step}`);
    if (!el) return;

    el.className = 'timeline-item'; // Reset
    if (idx < currentIndex) {
      el.classList.add('completed');
    } else if (idx === currentIndex) {
      el.classList.add('active');
    }
  });

  // Mettre à jour le nom du chauffeur si en livraison
  const driverText = document.getElementById('track-driver-name');
  if (order.status === 'delivering' && order.driverName) {
    driverText.innerHTML = `<strong>${order.driverName}</strong> est en route (Véhicule : Moto)`;
  } else if (order.status === 'delivered') {
    driverText.innerHTML = `Commande livrée par <strong>${order.driverName || 'Ahmed'}</strong>`;
  } else {
    driverText.innerText = "Le livreur récupère la commande";
  }
}

// --- 9. Simulateur de Carte Interactive SVG ---
function initLiveMap(order) {
  const mapTag = document.getElementById('map-simulation-tag');
  const bike = document.getElementById('deliveryBike');
  const roadProgress = document.getElementById('roadProgress');
  
  // Réinitialiser les animations en cours
  if (mapAnimationInterval) {
    clearInterval(mapAnimationInterval);
    mapAnimationInterval = null;
  }

  if (order.status === 'delivering') {
    mapTag.innerText = "Livreur en route";
    mapTag.className = "badge bg-success";
    bike.style.display = "flex";

    const path = document.getElementById('roadProgress');
    const pathLength = path.getTotalLength();
    
    // Définir la route comme pointillée verte
    roadProgress.style.strokeDasharray = pathLength;
    roadProgress.style.strokeDashoffset = pathLength;

    let startTime = null;
    const duration = 15000; // 15 secondes de trajet simulé

    function animate(timestamp) {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      let percent = Math.min(progress / duration, 1);

      // Calcul du point sur la route SVG
      const currentLength = percent * pathLength;
      const point = path.getPointAtLength(currentLength);
      
      // Positionner l'icône de la moto
      bike.style.left = `${point.x}px`;
      bike.style.top = `${point.y}px`;

      // Orienter l'icône selon l'angle de la route
      if (currentLength + 2 < pathLength) {
        const nextPoint = path.getPointAtLength(currentLength + 2);
        const angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) * 180 / Math.PI;
        bike.style.transform = `rotate(${angle}deg)`;
      }

      // Mettre à jour le dessin de la ligne verte de trajet
      roadProgress.style.strokeDashoffset = pathLength - currentLength;

      if (percent < 1 && order.status === 'delivering') {
        mapAnimationInterval = requestAnimationFrame(animate);
      } else if (percent === 1) {
        mapTag.innerText = "Livreur arrivé à destination";
        mapTag.className = "badge bg-warning text-dark";
        showToast("🔔 Le livreur est arrivé devant chez vous !");
      }
    }

    mapAnimationInterval = requestAnimationFrame(animate);

  } else if (order.status === 'delivered') {
    mapTag.innerText = "Course terminée";
    mapTag.className = "badge bg-secondary";
    bike.style.display = "flex";
    
    // Positionner à la fin
    const path = document.getElementById('roadProgress');
    const pathLength = path.getTotalLength();
    const point = path.getPointAtLength(pathLength);
    
    bike.style.left = `${point.x}px`;
    bike.style.top = `${point.y}px`;
    bike.style.transform = `rotate(15deg)`;
    roadProgress.style.strokeDasharray = pathLength;
    roadProgress.style.strokeDashoffset = 0;
  } else {
    // Statuts received et preparing (Livreur attend au resto)
    mapTag.innerText = "Préparation en cours";
    mapTag.className = "badge bg-warning text-dark";
    bike.style.display = "flex";
    
    // Positionner au resto (début du tracé)
    bike.style.left = `60px`;
    bike.style.top = `60px`;
    bike.style.transform = `rotate(15deg)`;
    roadProgress.style.strokeDashoffset = roadProgress.getTotalLength ? roadProgress.getTotalLength() : 1000;
  }
}

// --- 10. Espace Restaurant ---
function changeRestaurantSession(restaurantId) {
  activeRestaurantId = restaurantId;
  renderRestaurantPortal();
  updateBadgeIndicators();
}

function renderRestaurantPortal() {
  const rest = RESTAURANTS.find(r => r.id === activeRestaurantId);
  document.getElementById('rest-portal-name').innerText = rest.name;

  // Filtrer les commandes pour ce resto
  const restOrders = state.orders.filter(o => o.restaurantId === activeRestaurantId);
  const pendingOrders = restOrders.filter(o => o.status === 'received');
  const completedOrders = restOrders.filter(o => o.status === 'delivered');
  const revenue = completedOrders.reduce((sum, o) => sum + o.subtotal, 0);

  document.getElementById('rest-stat-pending').innerText = pendingOrders.length;
  document.getElementById('rest-stat-completed').innerText = completedOrders.length;
  document.getElementById('rest-stat-revenue').innerText = revenue;

  // Liste des commandes
  const tbody = document.getElementById('rest-orders-table-body');
  if (restOrders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Aucune commande reçue à ce jour.</td></tr>`;
  } else {
    // Trier les commandes pour afficher les plus récentes en haut
    const sortedOrders = [...restOrders].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    tbody.innerHTML = sortedOrders.map(o => {
      const dateStr = new Date(o.createdAt).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'});
      
      let actionBtn = '';
      if (o.status === 'received') {
        actionBtn = `<button class="btn btn-sm btn-success rounded-pill px-3" onclick="restaurantAcceptOrder('${o.id}')">Accepter</button>`;
      } else if (o.status === 'preparing') {
        actionBtn = `<button class="btn btn-sm btn-warning rounded-pill px-3" onclick="restaurantReadyOrder('${o.id}')">Prêt pour Livreur</button>`;
      } else {
        actionBtn = `<span class="text-muted small">Aucune action</span>`;
      }

      const statusBadge = getStatusBadge(o.status);

      return `
        <tr>
          <td><strong class="text-mauri-green">${o.id}</strong><br><small class="text-muted">${dateStr}</small></td>
          <td><strong>${o.customerName}</strong><br><small class="text-muted">${o.district}</small></td>
          <td><span class="small">${o.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</span></td>
          <td class="fw-bold">${o.total} MRU</td>
          <td>${statusBadge}</td>
          <td>${actionBtn}</td>
        </tr>
      `;
    }).join('');
  }

  // Rendre la liste du menu de gestion
  const menuMockList = document.getElementById('rest-menu-mock-list');
  menuMockList.innerHTML = rest.menu.map(dish => `
    <div class="list-group-item d-flex justify-content-between align-items-center px-0">
      <div class="d-flex align-items-center gap-2">
        <img src="${dish.image}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 8px;">
        <div>
          <h6 class="mb-0 fw-bold small">${dish.name}</h6>
          <span class="text-muted small">${dish.price} MRU</span>
        </div>
      </div>
      <div class="form-check form-switch">
        <input class="form-check-input" type="checkbox" role="switch" checked onchange="showToast('Disponibilité du plat modifiée !')">
      </div>
    </div>
  `).join('');
}

function restaurantAcceptOrder(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;

  order.status = 'preparing';
  saveState();
  showToast(`Commande ${orderId} acceptée et passée en cuisine.`);
  renderRestaurantPortal();
  updateBadgeIndicators();

  // Si le client suit cette commande, mettre à jour son UI en tâche de fond
  if (currentTrackingOrderId === orderId && currentClientSubview === 'tracking') {
    showOrderTracking(orderId);
  }
}

function restaurantReadyOrder(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;

  // Pour la simulation de la maquette, le fait que la commande soit prête la met à disposition des livreurs.
  // Elle reste 'preparing' jusqu'à ce que le livreur l'accepte et qu'elle passe en 'delivering'
  showToast(`Commande ${orderId} emballée et prête à être emportée !`);
  
  // Alerte globale démo pour orienter vers la vue Livreur
  setTimeout(() => {
    showToast(`🛵 Commande ${orderId} disponible pour livraison !`);
    updateAllViews();
  }, 1000);
}

// --- 11. Espace Livreur ---
function changeDriverSession(driverId) {
  activeDriverId = driverId;
  renderDriverPortal();
}

function renderDriverPortal() {
  const driver = DRIVERS.find(d => d.id === activeDriverId);
  document.getElementById('driver-portal-name').innerText = driver.name;

  // Calculs stats livreur
  const driverOrders = state.orders.filter(o => o.driverId === activeDriverId);
  const completedDeliveries = driverOrders.filter(o => o.status === 'delivered');
  // Gain simulé de 40 MRU par course
  const earnings = completedDeliveries.length * 45;

  document.getElementById('driver-stat-completed').innerText = completedDeliveries.length;
  document.getElementById('driver-stat-earnings').innerText = earnings;

  // Rendre les commandes disponibles pour la livraison
  // Critère : Commande prête (preparing) ET n'ayant aucun livreur assigné
  const availableOrders = state.orders.filter(o => o.status === 'preparing' && !o.driverId);
  const container = document.getElementById('driver-available-deliveries');

  if (availableOrders.length === 0) {
    container.innerHTML = `
      <div class="text-center py-5 border rounded-3 bg-light">
        <i class="bi bi-patch-check text-success fs-1"></i>
        <p class="text-muted mt-2 mb-0">Toutes les commandes ont été prises en charge !</p>
      </div>
    `;
  } else {
    container.innerHTML = availableOrders.map(o => {
      // Déterminer la distance fictive du resto
      const rest = RESTAURANTS.find(r => r.id === o.restaurantId);
      const dist = rest ? rest.distance : 1.5;
      
      return `
        <div class="card border border-2 border-light shadow-sm p-3 mb-3 rounded-3">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h5 class="fw-bold mb-0 text-mauri-green">${o.restaurantName}</h5>
            <span class="badge bg-mauri-gold text-dark fw-bold">+45 MRU</span>
          </div>
          <p class="text-muted small mb-2"><i class="bi bi-geo-alt-fill text-danger me-1"></i>Départ : Restaurant (${dist} km) ➔ Arrivée : ${o.district}</p>
          <div class="d-flex justify-content-between align-items-center pt-2 border-top">
            <span class="text-muted small">Articles : ${o.items.length} plats</span>
            <button class="btn btn-sm btn-mauri-primary rounded-pill px-4" onclick="driverAcceptDelivery('${o.id}')">Prendre la course</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Rendre le panneau de la livraison active
  const activePanel = document.getElementById('driver-active-delivery-panel');
  const activeOrder = state.orders.find(o => o.driverId === activeDriverId && o.status === 'delivering');

  if (!activeOrder) {
    activePanel.innerHTML = `
      <div class="text-center py-5">
        <i class="bi bi-bicycle text-secondary fs-1 mb-3"></i>
        <p class="text-secondary small mb-0">Aucune livraison en cours actuellement.</p>
        <p class="text-warning small fw-bold mt-2"><i class="bi bi-arrow-left"></i> Acceptez une course à gauche pour débuter !</p>
      </div>
    `;
  } else {
    activePanel.innerHTML = `
      <div class="mb-3">
        <span class="badge bg-warning text-dark mb-2">Simulation En Cours</span>
        <h5 class="fw-bold text-white mb-0">Trajet : ${activeOrder.restaurantName} ➔ ${activeOrder.district}</h5>
        <hr class="border-secondary">
      </div>
      <div class="bg-dark bg-opacity-50 p-3 rounded-3 mb-4">
        <h6 class="fw-bold text-warning mb-2"><i class="bi bi-person"></i> Infos Client</h6>
        <p class="mb-1 small"><strong>Nom</strong> : ${activeOrder.customerName}</p>
        <p class="mb-1 small"><strong>Téléphone</strong> : ${activeOrder.customerPhone}</p>
        <p class="mb-0 small"><strong>Adresse</strong> : Nouakchott, Quartier ${activeOrder.district}</p>
      </div>
      <div class="bg-dark bg-opacity-50 p-3 rounded-3 mb-4">
        <h6 class="fw-bold text-warning mb-2"><i class="bi bi-receipt"></i> Détail Commande</h6>
        <ul class="list-unstyled mb-0 small text-secondary">
          ${activeOrder.items.map(item => `<li>• ${item.quantity}x ${item.name}</li>`).join('')}
        </ul>
      </div>
      <div class="pt-2">
        <button class="btn btn-mauri-gold w-100 py-3 text-uppercase fw-bold" onclick="driverConfirmDelivered('${activeOrder.id}')">
          <i class="bi bi-house-check me-2"></i> Valider la livraison
        </button>
      </div>
    `;
  }
}

function driverAcceptDelivery(orderId) {
  const driver = DRIVERS.find(d => d.id === activeDriverId);
  const order = state.orders.find(o => o.id === orderId);
  
  if (!order) return;

  order.status = 'delivering';
  order.driverId = activeDriverId;
  order.driverName = driver.name;
  
  saveState();
  showToast(`Vous avez accepté la livraison de la commande ${orderId} !`);
  
  renderDriverPortal();
  updateBadgeIndicators();

  // Déclencher automatiquement la simulation cartographique
  if (currentTrackingOrderId === orderId && currentClientSubview === 'tracking') {
    showOrderTracking(orderId);
  }

  // Notifier le client
  setTimeout(() => {
    showToast(`🛵 Le livreur ${driver.name} est en route avec votre commande !`);
  }, 1000);
}

function driverConfirmDelivered(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;

  order.status = 'delivered';
  saveState();
  showToast(`Livraison de la commande ${orderId} validée avec succès !`);
  
  renderDriverPortal();
  updateBadgeIndicators();

  // Mettre à jour la vue client si elle suit cette commande
  if (currentTrackingOrderId === orderId && currentClientSubview === 'tracking') {
    showOrderTracking(orderId);
  }

  // Notifier le client
  setTimeout(() => {
    showToast(`🎉 Félicitations ! Votre commande ${orderId} a été livrée. Bon appétit !`);
  }, 800);
}

// --- 12. Espace Administrateur ---
function renderAdminPortal() {
  // Calculs KPIs
  const ordersCount = state.orders.length;
  const revenue = state.orders.reduce((sum, o) => sum + o.total, 0);

  document.getElementById('admin-stat-orders-count').innerText = ordersCount;
  document.getElementById('admin-stat-revenue').innerText = revenue;
  document.getElementById('admin-stat-partners').innerText = RESTAURANTS.length;
  document.getElementById('admin-stat-drivers').innerText = DRIVERS.length;

  // Journal de toutes les commandes
  const tbody = document.getElementById('admin-orders-log-body');
  tbody.innerHTML = state.orders.map(o => {
    const statusBadge = getStatusBadge(o.status);
    return `
      <tr>
        <td><strong>${o.id}</strong></td>
        <td>${o.restaurantName}</td>
        <td>${o.customerName} (${o.district})</td>
        <td><span class="small">${o.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</span></td>
        <td class="fw-bold">${o.total} MRU</td>
        <td><small>${o.driverName || '<span class="text-muted">Non assigné</span>'}</small></td>
        <td>${statusBadge}</td>
      </tr>
    `;
  }).join('');
}

function simulateNewRegistration(type) {
  if (type === 'restaurant') {
    const id = `new-rest-${Date.now()}`;
    const names = ["Desert Delights", "Tidjikja Café", "Nouadhibou Fish Market", "Oasis Fast-Food"];
    const name = names[Math.floor(Math.random() * names.length)];
    
    RESTAURANTS.push({
      id: id,
      name: name,
      description: "Nouvel établissement partenaire de qualité supérieure.",
      rating: 4.8,
      reviewsCount: 1,
      deliveryTime: '20-30',
      distance: 1.9,
      categoryIds: ['fast-food', 'boissons'],
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80',
      coverImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80',
      menu: [
        { id: `${id}-dish1`, name: "Thé à la Menthe et Beignets", description: "Joli goûter traditionnel mauritanien.", price: 90, image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&auto=format&fit=crop&q=80', category: 'boissons' }
      ]
    });
    showToast(`Nouveau restaurant "${name}" enregistré sur la plateforme !`);
  } else if (type === 'driver') {
    const id = `d-${DRIVERS.length + 1}`;
    const names = ["Sidi Ould Demba", "Ousmane Sow", "Dah Ould Ely", "Cheikhna Ould Salem"];
    const name = names[Math.floor(Math.random() * names.length)];
    
    DRIVERS.push({
      id: id,
      name: name,
      phone: '+222 46 99 00 11',
      status: 'active',
      vehicle: 'Moto',
      rating: 4.8
    });
    showToast(`Nouveau livreur "${name}" enregistré avec succès !`);
  }

  saveState();
  initSessionSelectors();
  updateAllViews();
}

// --- 13. Utilitaires UI ---
function getStatusBadge(status) {
  switch(status) {
    case 'received':
      return `<span class="badge-status badge-status-received"><i class="bi bi-clock"></i> Reçue</span>`;
    case 'preparing':
      return `<span class="badge-status badge-status-preparing"><i class="bi bi-egg-fried"></i> En cuisine</span>`;
    case 'delivering':
      return `<span class="badge-status badge-status-delivering"><i class="bi bi-bicycle"></i> En livraison</span>`;
    case 'delivered':
      return `<span class="badge-status badge-status-delivered"><i class="bi bi-check2-all"></i> Livrée</span>`;
    default:
      return `<span class="badge bg-secondary">Inconnu</span>`;
  }
}

function showToast(message) {
  const toastMessage = document.getElementById('toastMessage');
  const toastEl = document.getElementById('liveToast');
  
  if (toastMessage && toastEl) {
    toastMessage.innerText = message;
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
  }
}
