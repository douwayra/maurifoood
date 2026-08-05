<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Order;
use App\Models\Coupon;
use App\Models\ChatMessage;
use App\Models\Notification;
use App\Models\UserFavorite;
use App\Models\Restaurant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StartupController extends Controller
{
    public function clientDashboard(Request $request)
    {
        $user = Auth::user();

        $activeOrders = Order::where('user_id', $user->id)
            ->whereIn('status', ['received', 'preparing', 'delivering'])
            ->with(['items', 'restaurant'])
            ->orderBy('created_at', 'desc')
            ->get();

        $pastOrders = Order::where('user_id', $user->id)
            ->where('status', 'delivered')
            ->with(['items', 'restaurant'])
            ->orderBy('created_at', 'desc')
            ->get();

        $favoriteIds = UserFavorite::where('user_id', $user->id)
            ->pluck('restaurant_id')
            ->toArray();

        $favorites = Restaurant::whereIn('id', $favoriteIds)->get();

        return response([
            'cashback_balance' => $user->cashback_balance,
            'loyalty_points' => $user->loyalty_points,
            'saved_addresses' => json_decode($user->saved_addresses) ?: [],
            'saved_cards' => json_decode($user->saved_cards) ?: [],
            'active_orders' => $activeOrders,
            'past_orders' => $pastOrders,
            'favorites' => $favorites,
        ], 200);
    }

    public function toggleFavorite(Request $request)
    {
        $request->validate([
            'restaurant_id' => 'required|exists:restaurants,id'
        ]);

        $user = Auth::user();
        $restaurantId = $request->input('restaurant_id');

        $favorite = UserFavorite::where('user_id', $user->id)
            ->where('restaurant_id', $restaurantId)
            ->first();

        if ($favorite) {
            $favorite->delete();
            $isFavorite = false;
        } else {
            UserFavorite::create([
                'user_id' => $user->id,
                'restaurant_id' => $restaurantId
            ]);
            $isFavorite = true;
        }

        return response([
            'is_favorite' => $isFavorite,
            'message' => $isFavorite ? 'Ajouté aux favoris.' : 'Retiré des favoris.'
        ], 200);
    }

    public function addAddress(Request $request)
    {
        $request->validate([
            'label' => 'required|string',
            'address' => 'required|string',
            'district' => 'required|string',
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric'
        ]);

        $user = Auth::user();
        $addresses = json_decode($user->saved_addresses, true) ?: [];

        $newAddress = [
            'id' => count($addresses) > 0 ? max(array_column($addresses, 'id')) + 1 : 1,
            'label' => $request->input('label'),
            'address' => $request->input('address'),
            'district' => $request->input('district'),
            'latitude' => $request->input('latitude'),
            'longitude' => $request->input('longitude')
        ];

        $addresses[] = $newAddress;
        $user->saved_addresses = json_encode($addresses);
        $user->save();

        return response([
            'message' => 'Adresse enregistrée.',
            'saved_addresses' => $addresses
        ], 200);
    }

    public function deleteAddress(Request $request, $id)
    {
        $user = Auth::user();
        $addresses = json_decode($user->saved_addresses, true) ?: [];

        $addresses = array_values(array_filter($addresses, function ($addr) use ($id) {
            return $addr['id'] != $id;
        }));

        $user->saved_addresses = json_encode($addresses);
        $user->save();

        return response([
            'message' => 'Adresse supprimée.',
            'saved_addresses' => $addresses
        ], 200);
    }

    public function addCard(Request $request)
    {
        $request->validate([
            'brand' => 'required|string',
            'last4' => 'required|string|size:4',
            'expiry' => 'required|string',
            'holder' => 'required|string'
        ]);

        $user = Auth::user();
        $cards = json_decode($user->saved_cards, true) ?: [];

        $newCard = [
            'id' => count($cards) > 0 ? max(array_column($cards, 'id')) + 1 : 1,
            'brand' => $request->input('brand'),
            'last4' => $request->input('last4'),
            'expiry' => $request->input('expiry'),
            'holder' => $request->input('holder')
        ];

        $cards[] = $newCard;
        $user->saved_cards = json_encode($cards);
        $user->save();

        return response([
            'message' => 'Moyen de paiement ajouté.',
            'saved_cards' => $cards
        ], 200);
    }

    public function deleteCard(Request $request, $id)
    {
        $user = Auth::user();
        $cards = json_decode($user->saved_cards, true) ?: [];

        $cards = array_values(array_filter($cards, function ($c) use ($id) {
            return $c['id'] != $id;
        }));

        $user->saved_cards = json_encode($cards);
        $user->save();

        return response([
            'message' => 'Moyen de paiement supprimé.',
            'saved_cards' => $cards
        ], 200);
    }

    public function validateCoupon(Request $request)
    {
        $request->validate([
            'code' => 'required|string',
            'subtotal' => 'required|numeric'
        ]);

        $code = strtoupper($request->input('code'));
        $subtotal = $request->input('subtotal');

        $coupon = Coupon::where('code', $code)->first();

        if (!$coupon) {
            return response(['message' => 'Code promo invalide.'], 422);
        }

        if ($coupon->expires_at && now()->gt($coupon->expires_at)) {
            return response(['message' => 'Ce code promo a expiré.'], 422);
        }

        if ($subtotal < $coupon->min_order_value) {
            return response(['message' => "Le montant minimum pour ce code est de {$coupon->min_order_value} MRU."], 422);
        }

        return response([
            'message' => 'Code promo appliqué avec succès.',
            'coupon' => [
                'code' => $coupon->code,
                'discount_type' => $coupon->discount_type,
                'discount_value' => $coupon->discount_value
            ]
        ], 200);
    }

    public function getNotifications(Request $request)
    {
        $notifications = Notification::where('user_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->get();

        return response($notifications, 200);
    }

    public function markNotificationRead(Request $request, $id)
    {
        $notification = Notification::where('user_id', Auth::id())->findOrFail($id);
        $notification->read = true;
        $notification->save();

        return response(['message' => 'Notification marquée comme lue.'], 200);
    }

    public function markAllNotificationsRead(Request $request)
    {
        Notification::where('user_id', Auth::id())->update(['read' => true]);

        return response(['message' => 'Toutes les notifications ont été marquées comme lues.'], 200);
    }

    public function getOrderChat(Request $request, $id)
    {
        $order = Order::findOrFail($id);
        
        // Autoriser seulement le client et le livreur
        $user = Auth::user();
        if ($user->id !== $order->user_id && $user->id !== $order->driver_id) {
            return response(['message' => 'Non autorisé.'], 403);
        }

        $messages = ChatMessage::where('order_id', $order->id)
            ->with(['sender', 'receiver'])
            ->orderBy('created_at', 'asc')
            ->get();

        return response($messages, 200);
    }

    public function sendChatMessage(Request $request, $id)
    {
        $order = Order::findOrFail($id);
        $user = Auth::user();

        if ($user->id !== $order->user_id && $user->id !== $order->driver_id) {
            return response(['message' => 'Non autorisé.'], 403);
        }

        $request->validate([
            'message' => 'required|string'
        ]);

        $receiverId = ($user->id === $order->user_id) ? $order->driver_id : $order->user_id;

        if (!$receiverId) {
            return response(['message' => 'Aucun livreur n\'est encore assigné à cette commande.'], 422);
        }

        $chatMessage = ChatMessage::create([
            'order_id' => $order->id,
            'sender_id' => $user->id,
            'receiver_id' => $receiverId,
            'message' => $request->input('message')
        ]);

        $loadedMessage = ChatMessage::with(['sender', 'receiver'])->find($chatMessage->id);

        // Diffuser par websocket
        $this->broadcastEvent("orders.{$order->order_number}", 'new_chat_message', $loadedMessage);

        return response($loadedMessage, 201);
    }
}
