<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Ajouter des colonnes à la table users
        Schema::table('users', function (Blueprint $table) {
            $table->double('cashback_balance')->default(0.0)->after('phone');
            $table->integer('loyalty_points')->default(0)->after('cashback_balance');
            $table->text('saved_addresses')->nullable()->after('loyalty_points'); // Stockera du JSON
            $table->text('saved_cards')->nullable()->after('saved_addresses'); // Stockera du JSON
        });

        // 2. Créer la table coupons
        Schema::create('coupons', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('discount_type'); // 'fixed' ou 'percent'
            $table->double('discount_value');
            $table->double('min_order_value')->default(0.0);
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });

        // 3. Créer la table chat_messages
        Schema::create('chat_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->foreignId('sender_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('receiver_id')->constrained('users')->onDelete('cascade');
            $table->text('message');
            $table->timestamps();
        });

        // 4. Créer la table notifications
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('message');
            $table->string('type')->default('info'); // 'info', 'status', 'promo', 'chat'
            $table->boolean('read')->default(false);
            $table->timestamps();
        });

        // 5. Créer la table user_favorites
        Schema::create('user_favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('restaurant_id')->constrained()->onDelete('cascade');
            $table->timestamps();
            $table->unique(['user_id', 'restaurant_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_favorites');
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('chat_messages');
        Schema::dropIfExists('coupons');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['cashback_balance', 'loyalty_points', 'saved_addresses', 'saved_cards']);
        });
    }
};
