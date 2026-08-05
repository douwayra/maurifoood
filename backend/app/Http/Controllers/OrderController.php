<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Restaurant;
use App\Models\MenuItem;
use App\Models\DriverLocation;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;

class OrderController extends Controller
{
    public function create(Request $request)
    {
        $fields = $request->validate([
            'restaurant_id' => 'required|exists:restaurants,id',
            'items' => 'required|array|min:1',
            'items.*.id' => 'required|exists:menu_items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'district' => 'required|string',
            'customer_name' => 'required|string',
            'customer_phone' => 'required|string',
            'payment_method' => 'required|string|in:bankily,cash',
            'coupon_code' => 'nullable|string',
            'use_cashback' => 'nullable|boolean',
        ]);

        $restaurant = Restaurant::findOrFail($fields['restaurant_id']);
        
        // Calculer les montants
        $subtotal = 0;
        $orderItemsData = [];

        foreach ($fields['items'] as $itemData) {
            $menuItem = MenuItem::findOrFail($itemData['id']);
            $price = $menuItem->price;
            $qty = $itemData['quantity'];
            $subtotal += ($price * $qty);

            $orderItemsData[] = [
                'menu_item_id' => $menuItem->id,
                'name' => $menuItem->name,
                'price' => $price,
                'quantity' => $qty,
            ];
        }

        // Frais de livraison fictifs selon le quartier
        $deliveryFee = 40; // valeur par défaut
        $districtLower = strtolower($fields['district']);
        if (str_contains($districtLower, 'ksar')) $deliveryFee = 50;
        elseif (str_contains($districtLower, 'arafat')) $deliveryFee = 65;
        elseif (str_contains($districtLower, 'sebkha')) $deliveryFee = 60;
        elseif (str_contains($districtLower, 'dar naim')) $deliveryFee = 70;
        elseif (str_contains($districtLower, 'carrefour')) $deliveryFee = 60;

        // Coordonnées estimées par quartier pour le tracé de livraison
        $latitude = 18.0940;
        $longitude = -15.9680;
        if (str_contains($districtLower, 'ksar')) {
            $latitude = 18.0830;
            $longitude = -15.9760;
        } elseif (str_contains($districtLower, 'sebkha')) {
            $latitude = 18.0750;
            $longitude = -15.9900;
        } elseif (str_contains($districtLower, 'carrefour')) {
            $latitude = 18.0650;
            $longitude = -15.9750;
        } elseif (str_contains($districtLower, 'arafat')) {
            $latitude = 18.0550;
            $longitude = -15.9550;
        } elseif (str_contains($districtLower, 'dar naim')) {
            $latitude = 18.1150;
            $longitude = -15.9350;
        }

        // Gérer les réductions
        $discount = 0;
        if (!empty($fields['coupon_code'])) {
            $coupon = \App\Models\Coupon::where('code', strtoupper($fields['coupon_code']))->first();
            if ($coupon && (!$coupon->expires_at || now()->lt($coupon->expires_at)) && $subtotal >= $coupon->min_order_value) {
                if ($coupon->discount_type === 'percent') {
                    $discount = round(($subtotal * $coupon->discount_value) / 100, 2);
                } else {
                    $discount = $coupon->discount_value;
                }
            }
        }

        $totalAfterDiscount = max(0, $subtotal + $deliveryFee - $discount);
        
        $cashbackUsed = 0;
        $user = Auth::user();
        if ($user && !empty($fields['use_cashback']) && $fields['use_cashback'] == true) {
            $cashbackUsed = min($user->cashback_balance, $totalAfterDiscount);
            $user->cashback_balance = round($user->cashback_balance - $cashbackUsed, 2);
            $user->save();
        }

        $total = round($totalAfterDiscount - $cashbackUsed, 2);

        // Créer la commande
        $orderNumber = 'MF-' . rand(1000, 9999);
        $order = Order::create([
            'order_number' => $orderNumber,
            'customer_id' => $user ? $user->id : null,
            'restaurant_id' => $restaurant->id,
            'status' => 'received',
            'subtotal' => $subtotal,
            'delivery_fee' => $deliveryFee,
            'total' => $total,
            'district' => $fields['district'],
            'customer_name' => $fields['customer_name'],
            'customer_phone' => $fields['customer_phone'],
            'payment_status' => $fields['payment_method'] === 'cash' ? 'pending' : 'pending',
            'payment_method' => $fields['payment_method'],
            'latitude' => $latitude,
            'longitude' => $longitude,
        ]);

        // Créer les éléments de commande
        foreach ($orderItemsData as $item) {
            $order->items()->create($item);
        }

        // Charger les relations
        $order->load('items');

        // Créer une notification de commande passée
        if ($user) {
            $notif = \App\Models\Notification::create([
                'user_id' => $user->id,
                'title' => 'Commande reçue 📦',
                'message' => "Votre commande {$orderNumber} chez {$restaurant->name} a été enregistrée.",
                'type' => 'status'
            ]);
            $this->broadcastEvent("user.{$user->id}", 'notification_received', $notif);
        }

        // Diffuser au restaurant concerné en temps réel
        $this->broadcastEvent("restaurant.{$restaurant->id}", 'order_placed', [
            'order' => $order
        ]);

        return response($order, 201);
    }

    public function pay(Request $request, $id)
    {
        $order = Order::findOrFail($id);

        // Simulation Bankily : Validation
        $order->payment_status = 'paid';
        $order->save();

        // Diffuser le succès du paiement au client
        $this->broadcastEvent("orders.{$order->order_number}", 'payment_success', [
            'order_id' => $order->id,
            'payment_status' => 'paid'
        ]);

        // Créer une notification de paiement
        if ($order->customer_id) {
            $notif = \App\Models\Notification::create([
                'user_id' => $order->customer_id,
                'title' => 'Paiement accepté 💳',
                'message' => "Le paiement Bankily pour votre commande {$order->order_number} a été validé.",
                'type' => 'status'
            ]);
            $this->broadcastEvent("user.{$order->customer_id}", 'notification_received', $notif);
        }

        return response([
            'message' => 'Paiement simulé avec succès.',
            'order' => $order
        ], 200);
    }

    public function track($id)
    {
        // On cherche par ID ou par numéro de commande (MF-xxxx)
        $order = Order::where('id', $id)
            ->orWhere('order_number', $id)
            ->with(['items', 'restaurant', 'driver'])
            ->first();

        if (!$order) {
            return response(['message' => 'Commande non trouvée.'], 404);
        }

        // Récupérer la dernière position GPS du livreur si en cours de livraison
        $driverLocation = null;
        if ($order->driver_id && $order->status === 'delivering') {
            $driverLocation = DriverLocation::where('driver_id', $order->driver_id)
                ->orderBy('updated_at', 'desc')
                ->first();
        }

        return response([
            'order' => $order,
            'driver_location' => $driverLocation
        ], 200);
    }
}
