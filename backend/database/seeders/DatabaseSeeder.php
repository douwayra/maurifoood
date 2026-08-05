<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use App\Models\User;
use App\Models\Restaurant;
use App\Models\MenuItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Créer le Super Admin
        User::create([
            'name' => 'Admin MauriFood',
            'email' => 'admin@maurifood.mr',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'phone' => '+222 45 00 00 00',
            'email_verified_at' => now(),
        ]);

        // 2. Créer les clients
        User::create([
            'name' => 'Mariem Mint Ahmed',
            'email' => 'mariem@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'client',
            'phone' => '+222 46 99 88 77',
            'email_verified_at' => now(),
        ]);

        User::create([
            'name' => 'Ely Ould Mohamed',
            'email' => 'ely@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'client',
            'phone' => '+222 33 44 55 66',
            'email_verified_at' => now(),
        ]);

        // 3. Créer les chauffeurs (Livreurs)
        $driversData = [
            ['name' => 'Ahmed Ould Babacar', 'email' => 'ahmed.driver@maurifood.mr', 'phone' => '+222 46 00 11 22'],
            ['name' => 'Mohamed Lemine', 'email' => 'mohamed.driver@maurifood.mr', 'phone' => '+222 36 88 77 66'],
            ['name' => 'Amadou Diallo', 'email' => 'amadou.driver@maurifood.mr', 'phone' => '+222 26 44 55 99'],
            ['name' => 'Sidi Ould Mbarek', 'email' => 'sidi.driver@maurifood.mr', 'phone' => '+222 47 33 22 11'],
        ];

        foreach ($driversData as $d) {
            User::create([
                'name' => $d['name'],
                'email' => $d['email'],
                'password' => Hash::make('password'),
                'role' => 'driver',
                'phone' => $d['phone'],
                'email_verified_at' => now(),
            ]);
        }

        // 4. Créer les restaurants et leurs propriétaires
        $restaurantsData = [
            [
                'id_slug' => 'tfeila-gastro',
                'name' => 'Tfeila Gastronomie',
                'description' => 'Le temple de la cuisine mauritanienne authentique et de la gastronomie sahélienne.',
                'rating' => 4.9,
                'reviews_count' => 148,
                'delivery_time' => '20-30',
                'distance' => 1.2,
                'category_ids' => ['cuisine-mauri', 'grillades'],
                'image' => 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=600&auto=format&fit=crop&q=80',
                'cover_image' => 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=1200&auto=format&fit=crop&q=80',
                'latitude' => 18.0850,
                'longitude' => -15.9750,
                'owner_email' => 'owner.tfeila@maurifood.mr',
                'owner_name' => 'Propriétaire Tfeila',
                'menu' => [
                    [
                        'name' => 'Thieboudienne Poisson (Riz Rouge)',
                        'description' => 'Le plat national mauritanien. Riz rouge mijoté au poisson frais (Thiof), carotte, manioc, chou et sauce épicée.',
                        'price' => 220,
                        'image' => 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=400&auto=format&fit=crop&q=80',
                        'category' => 'cuisine-mauri',
                        'popular' => true
                    ],
                    [
                        'name' => 'Couscous au Chameau',
                        'description' => 'Couscous de blé traditionnel servi avec une viande de chameau tendre mijotée aux légumes du désert.',
                        'price' => 280,
                        'image' => 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400&auto=format&fit=crop&q=80',
                        'category' => 'cuisine-mauri',
                        'popular' => true
                    ],
                    [
                        'name' => 'Mafé au Boeuf',
                        'description' => 'Mijoté de bœuf dans une sauce onctueuse à la pâte d\'arachide, servi avec du riz blanc brisé.',
                        'price' => 200,
                        'image' => 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400&auto=format&fit=crop&q=80',
                        'category' => 'cuisine-mauri',
                        'popular' => false
                    ],
                    [
                        'name' => 'Méchoui de Chameau (Portion)',
                        'description' => 'Morceaux de bosse de chameau rôtis au four traditionnel, fondants à souhait, épices sahariennes.',
                        'price' => 350,
                        'image' => 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=80',
                        'category' => 'grillades',
                        'popular' => true
                    ]
                ]
            ],
            [
                'id_slug' => 'chez-aminata',
                'name' => 'Chez Aminata',
                'description' => 'Une adresse légendaire de Tevragh Zeina pour les saveurs authentiques, les Thieboudiennes royaux et les Atayas mousseux d\'Aminata.',
                'rating' => 4.9,
                'reviews_count' => 172,
                'delivery_time' => '15-25',
                'distance' => 1.1,
                'category_ids' => ['cuisine-mauri', 'grillades', 'boissons'],
                'image' => 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=600&auto=format&fit=crop&q=80',
                'cover_image' => 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=1200&auto=format&fit=crop&q=80',
                'latitude' => 18.0900,
                'longitude' => -15.9800,
                'owner_email' => 'owner.aminata@maurifood.mr',
                'owner_name' => 'Aminata',
                'menu' => [
                    [
                        'name' => 'Thieboudienne de Chez Aminata',
                        'description' => 'Le célèbre riz rouge sénégalo-mauritanien mijoté au Thiof frais, légumes du jardin et sa farce persillée relevée.',
                        'price' => 240,
                        'image' => 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=400&auto=format&fit=crop&q=80',
                        'category' => 'cuisine-mauri',
                        'popular' => true
                    ],
                    [
                        'name' => 'Méchoui de Mouton de l\'Assaba',
                        'description' => 'Morceaux de viande de mouton tendre rôtis lentement au four traditionnel, servis avec du riz épicé.',
                        'price' => 380,
                        'image' => 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&auto=format&fit=crop&q=80',
                        'category' => 'grillades',
                        'popular' => true
                    ],
                    [
                        'name' => 'Ataya Mousseux d\'Aminata',
                        'description' => 'Le thé à la menthe mauritanien préparé avec soin, servi chaud avec ses trois mousses rituelles.',
                        'price' => 60,
                        'image' => 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&auto=format&fit=crop&q=80',
                        'category' => 'boissons',
                        'popular' => false
                    ]
                ]
            ],
            [
                'id_slug' => 'chinguetti-grill',
                'name' => 'Chinguetti Grill',
                'description' => 'Spécialiste des grillades au feu de bois et méchouis parfumés.',
                'rating' => 4.8,
                'reviews_count' => 96,
                'delivery_time' => '15-25',
                'distance' => 2.5,
                'category_ids' => ['grillades'],
                'image' => 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop&q=80',
                'cover_image' => 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&auto=format&fit=crop&q=80',
                'latitude' => 18.0950,
                'longitude' => -15.9700,
                'owner_email' => 'owner.chinguetti@maurifood.mr',
                'owner_name' => 'Propriétaire Chinguetti',
                'menu' => [
                    [
                        'name' => 'Brochettes Tevragh Zeina (3 pièces)',
                        'description' => 'Brochettes tendres de filet de bœuf ou de chameau grillées au charbon, servies avec des oignons marinés et frites.',
                        'price' => 180,
                        'image' => 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&auto=format&fit=crop&q=80',
                        'category' => 'grillades',
                        'popular' => true
                    ],
                    [
                        'name' => 'Demi Poulet Braisé',
                        'description' => 'Poulet mariné au citron et moutarde locale, grillé au charbon de bois. Tendre à l\'intérieur, croustillant à l\'extérieur.',
                        'price' => 240,
                        'image' => 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&auto=format&fit=crop&q=80',
                        'category' => 'grillades',
                        'popular' => true
                    ],
                    [
                        'name' => 'Méchoui d\'Agneau Mauri',
                        'description' => 'Gigot d\'agneau rôti lentement façon nomade, assaisonné de gros sel et poivre noir.',
                        'price' => 320,
                        'image' => 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=80',
                        'category' => 'grillades',
                        'popular' => false
                    ]
                ]
            ],
            [
                'id_slug' => 'el-medina-burger',
                'name' => 'El Medina Burger & Fast-Food',
                'description' => 'Burgers gourmets et frites maison avec une touche locale unique.',
                'rating' => 4.6,
                'reviews_count' => 210,
                'delivery_time' => '10-20',
                'distance' => 0.8,
                'category_ids' => ['fast-food', 'sandwichs'],
                'image' => 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
                'cover_image' => 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&auto=format&fit=crop&q=80',
                'latitude' => 18.0820,
                'longitude' => -15.9790,
                'owner_email' => 'owner.elmedina@maurifood.mr',
                'owner_name' => 'Propriétaire El Medina',
                'menu' => [
                    [
                        'name' => 'Sahara Burger Premium',
                        'description' => 'Double steak de bœuf local, fromage mauritanien artisanal fondu, bacon de chameau croustillant, sauce aux dattes et oignons caramélisés.',
                        'price' => 190,
                        'image' => 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80',
                        'category' => 'fast-food',
                        'popular' => true
                    ],
                    [
                        'name' => 'Crispy Poulet Burger',
                        'description' => 'Filet de poulet croustillant mariné aux épices douces, cheddar, laitue, sauce mayonnaise épicée.',
                        'price' => 160,
                        'image' => 'https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=400&auto=format&fit=crop&q=80',
                        'category' => 'fast-food',
                        'popular' => true
                    ]
                ]
            ],
            [
                'id_slug' => 'pizza-oasis',
                'name' => 'Pizza Sahara Oasis',
                'description' => 'Pizzas cuites au four de pierre avec des ingrédients frais locaux.',
                'rating' => 4.7,
                'reviews_count' => 112,
                'delivery_time' => '20-30',
                'distance' => 3.1,
                'category_ids' => ['pizzas'],
                'image' => 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80',
                'cover_image' => 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop&q=80',
                'latitude' => 18.1000,
                'longitude' => -15.9600,
                'owner_email' => 'owner.pizza@maurifood.mr',
                'owner_name' => 'Propriétaire Pizza',
                'menu' => [
                    [
                        'name' => 'Pizza Mauritanienne',
                        'description' => 'Base tomate, fromage local du Sahel râpé, viande de chameau hachée assaisonnée, poivrons verts, olives noires et épices sahariennes.',
                        'price' => 220,
                        'image' => 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80',
                        'category' => 'pizzas',
                        'popular' => true
                    ]
                ]
            ],
            [
                'id_slug' => 'sandwicherie-port',
                'name' => 'Sandwicherie du Port',
                'description' => 'Les meilleurs wraps et sandwichs chauds servis rapidement.',
                'rating' => 4.5,
                'reviews_count' => 78,
                'delivery_time' => '15-25',
                'distance' => 1.8,
                'category_ids' => ['sandwichs'],
                'image' => 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=600&auto=format&fit=crop&q=80',
                'cover_image' => 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=1200&auto=format&fit=crop&q=80',
                'latitude' => 18.0750,
                'longitude' => -15.9850,
                'owner_email' => 'owner.port@maurifood.mr',
                'owner_name' => 'Propriétaire Port',
                'menu' => [
                    [
                        'name' => 'Chawarma Tevragh Zeina (Poulet)',
                        'description' => 'Pain libanais garni de poulet mariné rôti à la broche, crème d\'ail (toum), salade de chou et frites.',
                        'price' => 120,
                        'image' => 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=400&auto=format&fit=crop&q=80',
                        'category' => 'sandwichs',
                        'popular' => true
                    ]
                ]
            ],
            [
                'id_slug' => 'palais-the-douceurs',
                'name' => 'Le Palais du Thé & Douceurs',
                'description' => 'Jus traditionnels pressés à froid, thé mauritanien et desserts faits maison.',
                'rating' => 4.9,
                'reviews_count' => 165,
                'delivery_time' => '10-20',
                'distance' => 0.5,
                'category_ids' => ['desserts', 'boissons'],
                'image' => 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80',
                'cover_image' => 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=1200&auto=format&fit=crop&q=80',
                'latitude' => 18.0870,
                'longitude' => -15.9720,
                'owner_email' => 'owner.palais@maurifood.mr',
                'owner_name' => 'Propriétaire Palais',
                'menu' => [
                    [
                        'name' => 'Jus de Bouye Artisanal (50cl)',
                        'description' => 'Boisson locale onctueuse préparée à base de pain de singe (fruit du baobab) et de lait concentré sucré.',
                        'price' => 80,
                        'image' => 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&auto=format&fit=crop&q=80',
                        'category' => 'boissons',
                        'popular' => true
                    ],
                    [
                        'name' => 'Service Ataya Traditionnel (Livré Chaud)',
                        'description' => 'La cérémonie du thé mauritanien à domicile. Trois verres mousseux et chauds dans un thermos.',
                        'price' => 90,
                        'image' => 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&auto=format&fit=crop&q=80',
                        'category' => 'boissons',
                        'popular' => true
                    ]
                ]
            ]
        ];

        foreach ($restaurantsData as $r) {
            // Créer le propriétaire
            $owner = User::create([
                'name' => $r['owner_name'],
                'email' => $r['owner_email'],
                'password' => Hash::make('password'),
                'role' => 'restaurant_owner',
                'phone' => '+222 45 00 00 01',
                'email_verified_at' => now(),
            ]);

            // Créer le restaurant
            $restaurant = Restaurant::create([
                'user_id' => $owner->id,
                'slug' => $r['id_slug'],
                'name' => $r['name'],
                'description' => $r['description'],
                'rating' => $r['rating'],
                'reviews_count' => $r['reviews_count'],
                'delivery_time' => $r['delivery_time'],
                'distance' => $r['distance'],
                'image' => $r['image'],
                'cover_image' => $r['cover_image'],
                'category_ids' => $r['category_ids'],
                'latitude' => $r['latitude'],
                'longitude' => $r['longitude'],
            ]);

            // Créer les plats du menu
            foreach ($r['menu'] as $item) {
                MenuItem::create([
                    'restaurant_id' => $restaurant->id,
                    'name' => $item['name'],
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'image' => $item['image'],
                    'category' => $item['category'],
                    'popular' => $item['popular'],
                    'available' => true,
                ]);
            }
        }

        // 5. Créer les coupons de promotion
        \App\Models\Coupon::create([
            'code' => 'WELCOME20',
            'discount_type' => 'fixed',
            'discount_value' => 20,
            'min_order_value' => 100,
            'expires_at' => now()->addDays(30),
        ]);

        \App\Models\Coupon::create([
            'code' => 'FIRSTORDER',
            'discount_type' => 'fixed',
            'discount_value' => 30,
            'min_order_value' => 150,
            'expires_at' => now()->addDays(30),
        ]);

        \App\Models\Coupon::create([
            'code' => 'AID2026',
            'discount_type' => 'percent',
            'discount_value' => 15,
            'min_order_value' => 200,
            'expires_at' => now()->addDays(30),
        ]);

        // Mettre à jour Mariem avec des valeurs de démo
        $mariem = User::where('email', 'mariem@gmail.com')->first();
        if ($mariem) {
            $mariem->cashback_balance = 120.0;
            $mariem->loyalty_points = 350;
            $mariem->saved_addresses = json_encode([
                [
                    'id' => 1,
                    'label' => 'Maison 🏠',
                    'address' => 'Villa 12, Rue de la Dune, Tevragh Zeina',
                    'district' => 'Tevragh Zeina',
                    'latitude' => 18.0940,
                    'longitude' => -15.9680
                ],
                [
                    'id' => 2,
                    'label' => 'Bureau 💼',
                    'address' => 'Immeuble El Amana, Ksar, Nouakchott',
                    'district' => 'Ksar',
                    'latitude' => 18.0830,
                    'longitude' => -15.9760
                ]
            ]);
            $mariem->saved_cards = json_encode([
                [
                    'id' => 1,
                    'brand' => 'visa',
                    'last4' => '4242',
                    'expiry' => '12/28',
                    'holder' => 'Mariem Ahmed'
                ]
            ]);
            $mariem->save();

            // Créer quelques notifications de démo
            \App\Models\Notification::create([
                'user_id' => $mariem->id,
                'title' => 'Bienvenue sur MauriFood ! 🇲🇷',
                'message' => 'Profitez de 20 MRU de réduction sur votre première commande avec le code WELCOME20.',
                'type' => 'promo',
                'read' => false,
            ]);

            \App\Models\Notification::create([
                'user_id' => $mariem->id,
                'title' => 'Cashback crédité 💰',
                'message' => 'Félicitations, vous avez reçu 15 MRU de cashback sur votre dernière commande.',
                'type' => 'info',
                'read' => true,
            ]);
        }
    }
}

