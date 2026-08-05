<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\DriverLocation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DriverController extends Controller
{
    public function availableOrders(Request $request)
    {
        // Dans notre modèle, une commande prête est au statut 'preparing' et n'a pas encore de livreur
        $orders = Order::where('status', 'preparing')
            ->whereNull('driver_id')
            ->with('restaurant')
            ->orderBy('created_at', 'asc')
            ->get();

        return response($orders, 200);
    }

    public function assignOrder(Request $request, $id)
    {
        $order = Order::findOrFail($id);

        if ($order->driver_id) {
            return response(['message' => 'Cette course est déjà attribuée à un autre livreur.'], 400);
        }

        $user = Auth::user();
        if ($user->role !== 'driver') {
            return response(['message' => 'Réservé aux livreurs.'], 403);
        }

        $order->driver_id = $user->id;
        $order->status = 'delivering';
        $order->save();

        // Diffuser au client en temps réel
        $this->broadcastEvent("orders.{$order->order_number}", 'order_status_updated', [
            'status' => 'delivering',
            'driver_name' => $user->name,
            'driver_phone' => $user->phone
        ]);

        // Créer une notification client
        if ($order->customer_id) {
            $notif = \App\Models\Notification::create([
                'user_id' => $order->customer_id,
                'title' => 'En cours de livraison 🏍️',
                'message' => "Le livreur {$user->name} a pris en charge votre commande.",
                'type' => 'status'
            ]);
            $this->broadcastEvent("user.{$order->customer_id}", 'notification_received', $notif);
        }

        return response([
            'message' => 'Course acceptée.',
            'order' => $order
        ], 200);
    }

    public function updateLocation(Request $request)
    {
        $fields = $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
        ]);

        $user = Auth::user();
        if ($user->role !== 'driver') {
            return response(['message' => 'Réservé aux livreurs.'], 403);
        }

        $location = DriverLocation::updateOrCreate(
            ['driver_id' => $user->id],
            [
                'latitude' => $fields['latitude'],
                'longitude' => $fields['longitude'],
            ]
        );

        // Trouver la commande active de ce livreur
        $activeOrder = Order::where('driver_id', $user->id)
            ->where('status', 'delivering')
            ->first();

        // Diffuser la position GPS en temps réel sur le canal global admin pour la carte de supervision
        $this->broadcastEvent("admin", 'driver_location_updated', [
            'driver_id' => $user->id,
            'driver_name' => $user->name,
            'latitude' => $fields['latitude'],
            'longitude' => $fields['longitude'],
            'updated_at' => now()->toIso8601String()
        ]);

        if ($activeOrder) {
            // Diffuser la position GPS en temps réel au client qui suit sa commande
            $this->broadcastEvent("orders.{$activeOrder->order_number}", 'driver_location_updated', [
                'latitude' => $fields['latitude'],
                'longitude' => $fields['longitude']
            ]);
        }

        return response([
            'message' => 'Position GPS mise à jour.',
            'location' => $location
        ], 200);
    }

    public function deliverOrder(Request $request, $id)
    {
        $order = Order::findOrFail($id);

        if ($order->driver_id !== Auth::id()) {
            return response(['message' => 'Cette course ne vous appartient pas.'], 403);
        }

        $order->status = 'delivered';
        $order->save();

        // Diffuser au client en temps réel
        $this->broadcastEvent("orders.{$order->order_number}", 'order_status_updated', [
            'status' => 'delivered'
        ]);

        // Attribuer cashback et points fidélité au client
        $cashbackEarned = round($order->total * 0.05, 2); // 5% de cashback
        $pointsEarned = 15; // 15 points fidélité

        $customer = \App\Models\User::find($order->customer_id);
        if ($customer) {
            $customer->cashback_balance = round($customer->cashback_balance + $cashbackEarned, 2);
            $customer->loyalty_points = $customer->loyalty_points + $pointsEarned;
            $customer->save();

            // Créer une notification client
            $notif = \App\Models\Notification::create([
                'user_id' => $customer->id,
                'title' => 'Commande livrée ! 🎉',
                'message' => "Votre commande {$order->order_number} a été livrée. +{$cashbackEarned} MRU de cashback et +{$pointsEarned} points fidélité crédités !",
                'type' => 'status'
            ]);
            $this->broadcastEvent("user.{$customer->id}", 'notification_received', $notif);
        }

        return response([
            'message' => 'Commande livrée avec succès.',
            'order' => $order
        ], 200);
    }
}
