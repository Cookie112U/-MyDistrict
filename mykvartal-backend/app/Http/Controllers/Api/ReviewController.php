<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'task_id' => 'required|exists:tasks,id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
            'is_helper' => 'required|boolean', // true - отзыв для помощника, false - для создателя
        ]);

        $task = Task::findOrFail($validated['task_id']);
        $user = Auth::user();

        // Проверяем, может ли пользователь оставить отзыв
        if ($validated['is_helper']) {
            // Отзыв для помощника - может оставить только создатель задачи
            if ($task->user_id !== $user->id) {
                throw ValidationException::withMessages([
                    'task_id' => ['Вы не можете оставить отзыв помощнику для этой задачи'],
                ]);
            }
            $targetUser = $task->helper;
        } else {
            // Отзыв для создателя - может оставить только помощник
            if ($task->helper_id !== $user->id) {
                throw ValidationException::withMessages([
                    'task_id' => ['Вы не можете оставить отзыв создателю этой задачи'],
                ]);
            }
            $targetUser = $task->user;
        }

        if (!$targetUser) {
            throw ValidationException::withMessages([
                'task_id' => ['Невозможно оставить отзыв, так как задача не была выполнена'],
            ]);
        }

        // Проверяем, не оставлял ли уже отзыв
        $existingReview = Review::where('task_id', $task->id)
            ->where('reviewer_id', $user->id)
            ->where('is_helper', $validated['is_helper'])
            ->first();

        if ($existingReview) {
            throw ValidationException::withMessages([
                'task_id' => ['Вы уже оставили отзыв для этой задачи'],
            ]);
        }

        $review = Review::create([
            'task_id' => $task->id,
            'reviewer_id' => $user->id,
            'target_id' => $targetUser->id,
            'rating' => $validated['rating'],
            'comment' => $validated['comment'] ?? null,
            'is_helper' => $validated['is_helper'],
        ]);

        // Пересчитываем рейтинг пользователя
        $this->recalculateUserRating($targetUser);

        return response()->json($review->load('reviewer'), 201);
    }

    public function update(Request $request, Review $review)
    {
        if ($review->reviewer_id !== Auth::id()) {
            return response()->json(['message' => 'Вы не можете редактировать этот отзыв'], 403);
        }

        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $review->update($validated);

        // Пересчитываем рейтинг пользователя
        $targetUser = User::find($review->target_id);
        $this->recalculateUserRating($targetUser);

        return response()->json($review->load('reviewer'));
    }

    public function destroy(Review $review)
    {
        if ($review->reviewer_id !== Auth::id()) {
            return response()->json(['message' => 'Вы не можете удалить этот отзыв'], 403);
        }

        $targetUser = User::find($review->target_id);
        $review->delete();

        // Пересчитываем рейтинг пользователя
        $this->recalculateUserRating($targetUser);

        return response()->json(null, 204);
    }

    public function userReviews(User $user)
    {
        $reviews = Review::where('target_id', $user->id)
            ->with(['reviewer', 'task'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'user' => $user,
            'reviews' => $reviews,
            'average_rating' => $user->average_rating,
            'total_reviews' => $user->total_reviews,
        ]);
    }

    private function recalculateUserRating(User $user)
    {
        $averageRating = $user->reviewsReceived()->avg('rating');
        $user->update(['rating' => $averageRating ?? 0]);
    }
}