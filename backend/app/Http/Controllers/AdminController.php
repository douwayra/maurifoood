<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Restaurant;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function stats(Request $request)
    {
        if (Auth::user()->role !== 'admin') {
            return response(['message' => 'Réservé aux administrateurs.'], 403);
        }

        // KPIs globaux
        $totalRevenue = Order::where('status', 'delivered')->sum('total');
        $totalOrdersCount = Order::count();
        $partnerCount = Restaurant::count();
        $activeDriversCount = User::where('role', 'driver')->count();

        // Journal de toutes les commandes
        $ordersLog = Order::with(['restaurant', 'driver'])
            ->orderBy('created_at', 'desc')
            ->get();

        // Géolocalisations actives des livreurs
        $driverLocations = \App\Models\DriverLocation::with('driver')->get();

        return response([
            'stats' => [
                'totalRevenue' => (double) $totalRevenue,
                'totalOrdersCount' => $totalOrdersCount,
                'partnerCount' => $partnerCount,
                'activeDriversCount' => $activeDriversCount,
            ],
            'orders' => $ordersLog,
            'driverLocations' => $driverLocations
        ], 200);
    }

    public function createRestaurant(Request $request)
    {
        if (\Illuminate\Support\Facades\Auth::user()->role !== 'admin') {
            return response(['message' => 'Réservé aux administrateurs.'], 403);
        }

        $fields = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'delivery_time' => 'nullable|string',
            'distance' => 'nullable|numeric',
            'image' => 'nullable|string',
            'cover_image' => 'nullable|string',
            'category_ids' => 'required|array',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            // Infos propriétaire
            'owner_name' => 'required|string',
            'owner_email' => 'required|email|unique:users,email',
            'owner_password' => 'required|string|min:6',
        ]);

        // 1. Créer le propriétaire
        $owner = User::create([
            'name' => $fields['owner_name'],
            'email' => $fields['owner_email'],
            'password' => Hash::make($fields['owner_password']),
            'role' => 'restaurant_owner',
            'phone' => '+222 45 00 00 01',
        ]);

        // 2. Créer le restaurant
        $restaurant = Restaurant::create([
            'user_id' => $owner->id,
            'slug' => Str::slug($fields['name']),
            'name' => $fields['name'],
            'description' => $fields['description'] ?? '',
            'rating' => 5.0,
            'reviews_count' => 0,
            'delivery_time' => $fields['delivery_time'] ?? '15-25',
            'distance' => $fields['distance'] ?? 1.5,
            'image' => $fields['image'] ?? 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80',
            'cover_image' => $fields['cover_image'] ?? 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80',
            'category_ids' => $fields['category_ids'],
            'latitude' => $fields['latitude'] ?? 18.0850,
            'longitude' => $fields['longitude'] ?? -15.9750,
        ]);

        return response([
            'message' => 'Restaurant et propriétaire créés avec succès.',
            'restaurant' => $restaurant,
            'owner' => $owner
        ], 201);
    }

    public function createDriver(Request $request)
    {
        if (\Illuminate\Support\Facades\Auth::user()->role !== 'admin') {
            return response(['message' => 'Réservé aux administrateurs.'], 403);
        }

        $fields = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'phone' => 'required|string',
            'password' => 'required|string|min:6',
        ]);

        $driver = User::create([
            'name' => $fields['name'],
            'email' => $fields['email'],
            'password' => Hash::make($fields['password']),
            'role' => 'driver',
            'phone' => $fields['phone'],
        ]);

        return response([
            'message' => 'Compte livreur créé avec succès.',
            'driver' => $driver
        ], 201);
    }
}
