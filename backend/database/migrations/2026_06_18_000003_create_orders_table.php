<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique();
            $table->foreignId('customer_id')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('restaurant_id')->constrained('restaurants');
            $table->foreignId('driver_id')->nullable()->constrained('users')->onDelete('set null');
            $table->string('status')->default('received'); // received, preparing, delivering, delivered
            $table->double('subtotal');
            $table->double('delivery_fee');
            $table->double('total');
            $table->string('district');
            $table->string('customer_name');
            $table->string('customer_phone');
            $table->string('payment_status')->default('pending'); // pending, paid, failed
            $table->string('payment_method')->default('bankily'); // bankily, cash
            $table->double('latitude')->nullable();
            $table->double('longitude')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
