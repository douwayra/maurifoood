<?php

namespace App\Http\Controllers;

use App\Models\Restaurant;
use App\Models\MenuItem;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class RestaurantController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->query('q');
        if ($query) {
            $queryLower = strtolower($query);
            
            // Dictionnaire simple de synonymes/catégories
            $searchTerms = [$queryLower];
            if (str_contains($queryLower, 'pizza')) {
                $searchTerms = array_merge($searchTerms, ['italien', 'pizza', 'pizzas', 'fast-food']);
            } elseif (str_contains($queryLower, 'poisson') || str_contains($queryLower, 'fish') || str_contains($queryLower, 'thieb') || str_contains($queryLower, 'riz')) {
                $searchTerms = array_merge($searchTerms, ['poisson', 'thieb', 'cuisine-mauri']);
            } elseif (str_contains($queryLower, 'viande') || str_contains($queryLower, 'mechoui') || str_contains($queryLower, 'grillades') || str_contains($queryLower, 'chameau')) {
                $searchTerms = array_merge($searchTerms, ['grillades', 'mechoui', 'chameau']);
            } elseif (str_contains($queryLower, 'burger') || str_contains($queryLower, 'sand') || str_contains($queryLower, 'fast')) {
                $searchTerms = array_merge($searchTerms, ['fast-food', 'burger', 'sandwich']);
            }
            
            $restaurants = Restaurant::where(function($q) use ($searchTerms, $query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('description', 'like', "%{$query}%");
                
                foreach ($searchTerms as $term) {
                    $q->orWhere('category_ids', 'like', "%{$term}%");
                }
            })->orWhereHas('menuItems', function($q) use ($query, $searchTerms) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('description', 'like', "%{$query}%");
                
                foreach ($searchTerms as $term) {
                    $q->orWhere('name', 'like', "%{$term}%")
                      ->orWhere('description', 'like', "%{$term}%");
                }
            })->get();
            
            return response($restaurants, 200);
        }

        $restaurants = Restaurant::all();
        return response($restaurants, 200);
    }

    public function menu($slug)
    {
        $restaurant = Restaurant::where('slug', $slug)->with('menuItems')->first();
        if (!$restaurant) {
            return response(['message' => 'Restaurant non trouvé.'], 404);
        }
        return response($restaurant, 200);
    }

    public function orders(Request $request)
    {
        $restaurant = Restaurant::where('user_id', Auth::id())->first();
        if (!$restaurant) {
            return response(['message' => 'Vous ne possédez aucun restaurant.'], 403);
        }

        $orders = Order::where('restaurant_id', $restaurant->id)
            ->with('items')
            ->orderBy('created_at', 'desc')
            ->get();

        return response($orders, 200);
    }

    public function toggleAvailability($id)
    {
        $menuItem = MenuItem::findOrFail($id);
        $restaurant = Restaurant::findOrFail($menuItem->restaurant_id);

        if ($restaurant->user_id !== Auth::id()) {
            return response(['message' => 'Action non autorisée.'], 403);
        }

        $menuItem->available = !$menuItem->available;
        $menuItem->save();

        return response([
            'message' => 'Disponibilité modifiée avec succès.',
            'menu_item' => $menuItem
        ], 200);
    }

    public function acceptOrder($id)
    {
        $order = Order::findOrFail($id);
        $restaurant = Restaurant::findOrFail($order->restaurant_id);

        if ($restaurant->user_id !== Auth::id()) {
            return response(['message' => 'Action non autorisée.'], 403);
        }

        $order->status = 'preparing';
        $order->save();

        // Diffuser aux clients via WebSocket
        $this->broadcastEvent("orders.{$order->order_number}", 'order_status_updated', [
            'status' => 'preparing'
        ]);

        // Créer une notification client
        if ($order->customer_id) {
            $notif = \App\Models\Notification::create([
                'user_id' => $order->customer_id,
                'title' => 'En préparation 🍳',
                'message' => "Le restaurant {$restaurant->name} a commencé à préparer votre commande.",
                'type' => 'status'
            ]);
            $this->broadcastEvent("user.{$order->customer_id}", 'notification_received', $notif);
        }

        return response([
            'message' => 'Commande acceptée et en préparation.',
            'order' => $order
        ], 200);
    }

    public function readyOrder($id)
    {
        $order = Order::findOrFail($id);
        $restaurant = Restaurant::findOrFail($order->restaurant_id);

        if ($restaurant->user_id !== Auth::id()) {
            return response(['message' => 'Action non autorisée.'], 403);
        }

        // Diffuser aux livreurs en direct via WebSocket
        $this->broadcastEvent("drivers", 'order_ready_for_pickup', [
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'restaurant_name' => $restaurant->name,
            'district' => $order->district,
            'total' => $order->total,
        ]);

        // Créer une notification client
        if ($order->customer_id) {
            $notif = \App\Models\Notification::create([
                'user_id' => $order->customer_id,
                'title' => 'Commande prête ! 🥡',
                'message' => "Votre commande chez {$restaurant->name} est prête et attend d'être récupérée.",
                'type' => 'status'
            ]);
            $this->broadcastEvent("user.{$order->customer_id}", 'notification_received', $notif);
        }

        return response([
            'message' => 'Commande marquée prête pour le livreur.',
            'order' => $order
        ], 200);
    }
}
