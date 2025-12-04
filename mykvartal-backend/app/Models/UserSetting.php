<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'telegram_notifications',
        'telegram_chat_id',
        'default_location_type',
        'notification_radius',
        'preferred_categories',
        'show_on_map',
    ];

    protected $casts = [
        'telegram_notifications' => 'boolean',
        'notification_radius' => 'integer',
        'preferred_categories' => 'array',
        'show_on_map' => 'boolean',
    ];

    // Отношение к пользователю
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}