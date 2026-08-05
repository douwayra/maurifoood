<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\RestaurantController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\DriverController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\StartupController;

// Auth routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/verify-email', [AuthController::class, 'verifyEmail']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Client Dashboard & Profile routes
    Route::get('/client/dashboard', [StartupController::class, 'clientDashboard']);
    Route::post('/client/favorites', [StartupController::class, 'toggleFavorite']);
    Route::post('/client/addresses', [StartupController::class, 'addAddress']);
    Route::delete('/client/addresses/{id}', [StartupController::class, 'deleteAddress']);
    Route::post('/client/cards', [StartupController::class, 'addCard']);
    Route::delete('/client/cards/{id}', [StartupController::class, 'deleteCard']);
    Route::post('/orders/validate-coupon', [StartupController::class, 'validateCoupon']);

    // Notifications routes
    Route::get('/notifications', [StartupController::class, 'getNotifications']);
    Route::post('/notifications/{id}/read', [StartupController::class, 'markNotificationRead']);
    Route::post('/notifications/read-all', [StartupController::class, 'markAllNotificationsRead']);

    // Chat routes
    Route::get('/orders/{id}/chat', [StartupController::class, 'getOrderChat']);
    Route::post('/orders/{id}/chat', [StartupController::class, 'sendChatMessage']);

    // Admin routes
    Route::get('/admin/stats', [AdminController::class, 'stats']);
    Route::post('/admin/restaurants', [AdminController::class, 'createRestaurant']);
    Route::post('/admin/drivers', [AdminController::class, 'createDriver']);

    // Restaurant Owner routes
    Route::get('/restaurant/orders', [RestaurantController::class, 'orders']);
    Route::patch('/menu-items/{id}/availability', [RestaurantController::class, 'toggleAvailability']);
    Route::post('/orders/{id}/accept', [RestaurantController::class, 'acceptOrder']);
    Route::post('/orders/{id}/ready', [RestaurantController::class, 'readyOrder']);

    // Driver routes
    Route::get('/driver/orders/available', [DriverController::class, 'availableOrders']);
    Route::post('/orders/{id}/assign', [DriverController::class, 'assignOrder']);
    Route::post('/driver/location', [DriverController::class, 'updateLocation']);
    Route::post('/orders/{id}/deliver', [DriverController::class, 'deliverOrder']);
});

// Client Public/Semi-private routes
Route::get('/restaurants', [RestaurantController::class, 'index']);
Route::get('/restaurants/{slug}/menu', [RestaurantController::class, 'menu']);
Route::post('/orders', [OrderController::class, 'create']);
Route::post('/orders/{id}/pay', [OrderController::class, 'pay']);
Route::get('/orders/{id}/track', [OrderController::class, 'track']);

