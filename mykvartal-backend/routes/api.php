<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\AiAssistantController;
use App\Http\Controllers\Api\TelegramController;


// Публичные маршруты
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/password/forgot', [AuthController::class, 'forgotPassword']);
Route::post('/password/reset', [AuthController::class, 'resetPassword']);

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{category}', [CategoryController::class, 'show']); // Работает по ID
Route::get('/categories/slug/{slug}', [CategoryController::class, 'showBySlug']); // Добавьте для slug

Route::get('/tasks', [TaskController::class, 'index']);
Route::get('/tasks/{task}', [TaskController::class, 'show']);

// Защищенные маршруты
Route::middleware('auth:sanctum')->group(function () {
    // Аутентификация
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user/profile', [UserController::class, 'updateProfile']);
    Route::put('/user/settings', [UserController::class, 'updateSettings']);
    Route::put('/user/password', [UserController::class, 'updatePassword']);
    
    // Задачи
    Route::post('/tasks', [TaskController::class, 'store']);
    Route::put('/tasks/{task}', [TaskController::class, 'update']);
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);
    Route::post('/tasks/{task}/respond', [TaskController::class, 'respond']);
    Route::post('/tasks/{task}/accept-response/{response}', [TaskController::class, 'acceptResponse']);
    Route::post('/tasks/{task}/complete', [TaskController::class, 'complete']);
    Route::post('/tasks/{task}/cancel', [TaskController::class, 'cancel']);
    
    // Мои задачи
    Route::get('/my/tasks', [TaskController::class, 'myTasks']);
    Route::get('/my/responses', [TaskController::class, 'myResponses']);
    Route::get('/my/helping', [TaskController::class, 'myHelping']);
    
    // Отзывы
    Route::apiResource('reviews', ReviewController::class)->except(['index', 'show']);
    Route::get('/users/{user}/reviews', [ReviewController::class, 'userReviews']);
    
    // Сообщения
    Route::get('/messages/{task}', [MessageController::class, 'index']);
    Route::post('/messages/{task}', [MessageController::class, 'store']);
    Route::put('/messages/{message}/read', [MessageController::class, 'markAsRead']);
    
    // AI помощник
    Route::post('/ai/improve-description', [AiAssistantController::class, 'improveDescription']);
    Route::post('/ai/suggest-category', [AiAssistantController::class, 'suggestCategory']);
    Route::post('/ai/suggest-title', [AiAssistantController::class, 'suggestTitle']);
    
    // Telegram интеграция
    Route::post('/telegram/connect', [TelegramController::class, 'connect']);
    Route::post('/telegram/disconnect', [TelegramController::class, 'disconnect']);
    Route::post('/telegram/test-notification', [TelegramController::class, 'testNotification']);
});