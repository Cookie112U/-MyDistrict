<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'avatar',
        'rating',
        'completed_tasks',
        'helpful_tasks',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'rating' => 'float',
        'completed_tasks' => 'integer',
        'helpful_tasks' => 'integer',
    ];

    // Отношения

    /**
     * Получить задачи, созданные пользователем.
     */
    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    /**
     * Получить задачи, в которых пользователь является помощником.
     */
    public function helpingTasks(): HasMany
    {
        return $this->hasMany(Task::class, 'helper_id');
    }

    /**
     * Получить отклики пользователя на задачи.
     */
    public function taskResponses(): HasMany
    {
        return $this->hasMany(TaskResponse::class);
    }

    /**
     * Получить отзывы, оставленные пользователем.
     */
    public function reviewsGiven(): HasMany
    {
        return $this->hasMany(Review::class, 'reviewer_id');
    }

    /**
     * Получить отзывы, полученные пользователем.
     */
    public function reviewsReceived(): HasMany
    {
        return $this->hasMany(Review::class, 'target_id');
    }

    /**
     * Получить сообщения, отправленные пользователем.
     */
    public function sentMessages(): HasMany
    {
        return $this->hasMany(Message::class, 'sender_id');
    }

    /**
     * Получить сообщения, полученные пользователем.
     */
    public function receivedMessages(): HasMany
    {
        return $this->hasMany(Message::class, 'receiver_id');
    }

    /**
     * Получить настройки пользователя.
     */
    public function settings(): HasOne
    {
        return $this->hasOne(UserSetting::class);
    }

    /**
     * Получить средний рейтинг пользователя.
     */
    public function getAverageRatingAttribute(): float
    {
        return $this->reviewsReceived()->avg('rating') ?? 0;
    }

    /**
     * Получить общее количество отзывов.
     */
    public function getTotalReviewsAttribute(): int
    {
        return $this->reviewsReceived()->count();
    }

    /**
     * Хэшировать пароль при установке.
     */
    public function setPasswordAttribute($value): void
    {
        $this->attributes['password'] = bcrypt($value);
    }
}