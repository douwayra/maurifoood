<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('restaurants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('cascade'); // Owner
            $table->string('slug')->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->double('rating')->default(5.0);
            $table->integer('reviews_count')->default(0);
            $table->string('delivery_time')->default('15-25');
            $table->double('distance')->default(1.0);
            $table->string('image')->nullable();
            $table->string('cover_image')->nullable();
            $table->json('category_ids')->nullable(); // stored as json array
            $table->double('latitude')->nullable();
            $table->double('longitude')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('restaurants');
    }
};
