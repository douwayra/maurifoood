<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Restaurant extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'slug',
        'name',
        'description',
        'rating',
        'reviews_count',
        'delivery_time',
        'distance',
        'image',
        'cover_image',
        'category_ids',
        'latitude',
        'longitude',
    ];

    protected $casts = [
        'category_ids' => 'array',
        'rating' => 'double',
        'reviews_count' => 'integer',
        'distance' => 'double',
        'latitude' => 'double',
        'longitude' => 'double',
    ];

    public function menuItems()
    {
        return $this->hasMany(MenuItem::class);
    }

    public function owner()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
