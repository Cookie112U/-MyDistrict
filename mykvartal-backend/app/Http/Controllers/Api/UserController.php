<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;



class UserController extends Controller
{
    public function updateProfile(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'phone' => 'sometimes|nullable|string|max:20|unique:users,phone,' . $user->id,
            'avatar' => 'sometimes|nullable|string|max:500',
        ]);

        $user->update($validated);

        return response()->json($user->load('settings'));
    }

    public function updateSettings(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'telegram_notifications' => 'sometimes|boolean',
            'telegram_chat_id' => 'sometimes|nullable|string|max:100',
            'default_location_type' => 'sometimes|in:house,block,city',
            'notification_radius' => 'sometimes|integer|min:1|max:50',
            'preferred_categories' => 'sometimes|nullable|array',
            'preferred_categories.*' => 'integer|exists:categories,id',
            'show_on_map' => 'sometimes|boolean',
        ]);

        if (isset($validated['preferred_categories'])) {
            $validated['preferred_categories'] = json_encode($validated['preferred_categories']);
        }

        // Используем updateOrCreate для настроек
        if ($user->settings) {
            $user->settings()->update($validated);
        } else {
            $user->settings()->create($validated);
        }

        return response()->json($user->load('settings'));
    }

    public function updatePassword(Request $request)
    {
        $user = Auth::user();

        $request->validate([
            'current_password' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        if (!Hash::check($request->current_password, $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Текущий пароль неверен'],
            ]);
        }

        $user->update([
            'password' => Hash::make($request->password)
        ]);

        return response()->json(['message' => 'Пароль успешно изменен']);
    }

    public function show(User $user)
    {
        return response()->json([
            'user' => $user->load('settings'),
            'stats' => [
                'tasks_created' => $user->tasks()->count(),
                'tasks_completed' => $user->helpingTasks()->where('status', 'completed')->count(),
                'average_rating' => $user->average_rating,
                'total_reviews' => $user->total_reviews,
            ],
        ]);
    }

    public function stats()
    {
        $user = Auth::user();

        return response()->json([
            'tasks_created' => $user->tasks()->count(),
            'tasks_helping' => $user->helpingTasks()->where('status', 'in_progress')->count(),
            'tasks_completed' => $user->helpingTasks()->where('status', 'completed')->count(),
            'responses_sent' => $user->taskResponses()->count(),
            'reviews_received' => $user->reviewsReceived()->count(),
            'rating' => $user->rating,
        ]);
    }
}