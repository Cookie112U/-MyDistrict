<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Task extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'category_id',
        'helper_id',
        'title',
        'description',
        'location_type',
        'address',
        'latitude',
        'longitude',
        'task_type',
        'price',
        'status',
        'expires_at',
        'views',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'expires_at' => 'datetime',
        'views' => 'integer',
    ];

    // Отношения
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function helper()
    {
        return $this->belongsTo(User::class, 'helper_id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function responses()
    {
        return $this->hasMany(TaskResponse::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function messages()
    {
        return $this->hasMany(Message::class);
    }

    // Скоупы
    public function scopeActive($query)
    {
        return $query->whereIn('status', ['pending', 'active', 'in_progress']);
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeInRadius($query, $lat, $lng, $radius = 1)
    {
        if (!$lat || !$lng) return $query;
        
        // Формула гаверсинуса для расчета расстояния
        return $query->selectRaw("*, 
            (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
            cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
            sin(radians(latitude)))) AS distance", [$lat, $lng, $lat])
            ->having('distance', '<=', $radius)
            ->orderBy('distance');
    }

    // Аксессоры
    public function getIsExpiredAttribute()
    {
        return $this->expires_at && $this->expires_at->isPast();
    }

    public function getHasHelperAttribute()
    {
        return !is_null($this->helper_id);
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }
    
    public function scopeInProgress($query)
    {
        return $query->where('status', 'in_progress');
    }
}