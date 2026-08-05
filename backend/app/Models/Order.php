<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_number',
        'customer_id',
        'restaurant_id',
        'driver_id',
        'status',
        'subtotal',
        'delivery_fee',
        'total',
        'district',
        'customer_name',
        'customer_phone',
        'payment_status',
        'payment_method',
        'latitude',
        'longitude',
    ];

    protected $casts = [
        'subtotal' => 'double',
        'delivery_fee' => 'double',
        'total' => 'double',
        'latitude' => 'double',
        'longitude' => 'double',
    ];

    public function customer()
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function restaurant()
    {
        return $this->belongsTo(Restaurant::class);
    }

    public function driver()
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }
}
