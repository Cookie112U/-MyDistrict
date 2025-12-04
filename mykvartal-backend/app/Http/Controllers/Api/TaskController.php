<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\TaskResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $query = Task::with(['user', 'category', 'responses.user'])
            ->active()
            ->orderBy('created_at', 'desc');

        // Фильтры
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('location_type')) {
            $query->where('location_type', $request->location_type);
        }

        if ($request->filled('task_type')) {
            $query->where('task_type', $request->task_type);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Геопоиск
        if ($request->filled(['latitude', 'longitude', 'radius'])) {
            $query->inRadius(
                $request->latitude,
                $request->longitude,
                $request->radius
            );
        }

        // Поиск по тексту
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $tasks = $query->paginate($request->get('per_page', 15));

        return response()->json($tasks);
    }

    public function show($id)
    {
        try {
            $task = Task::with(['user', 'category', 'responses.user'])
                       ->find($id);
            
            if (!$task) {
                return response()->json([
                    'success' => false,
                    'message' => 'Такой задачи не существует'
                ], 404);
            }
            
            return response()->json([
                'success' => true,
                'data' => $task,
                'message' => 'Задача успешно восстановлена'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Ошибка восстановления задачи: ' . $e->getMessage()
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|min:10|max:2000',
            'category_id' => 'required|exists:categories,id',
            'location_type' => 'required|in:house,block,city',
            'address' => 'nullable|string|max:500',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'task_type' => 'required|in:free,paid,exchange',
            'price' => 'nullable|numeric|min:0|max:10000',
            'expires_at' => 'nullable|date|after:now',
        ]);

        $validated['user_id'] = Auth::id();
        $validated['status'] = 'pending';

        $task = Task::create($validated);

        return response()->json($task->load(['user', 'category']), 201);
    }

    public function update(Request $request, Task $task)
    {
        // Проверяем, что пользователь является создателем задачи
        if ($task->user_id !== Auth::id()) {
            return response()->json(['message' => 'Недостаточно прав для редактирования задачи'], 403);
        }

        // Проверяем, что задача можно редактировать
        if (!in_array($task->status, ['pending', 'active'])) {
            return response()->json(['message' => 'Нельзя редактировать задачу в текущем статусе'], 400);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string|min:10|max:2000',
            'category_id' => 'sometimes|exists:categories,id',
            'location_type' => 'sometimes|in:house,block,city',
            'address' => 'nullable|string|max:500',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'task_type' => 'sometimes|in:free,paid,exchange',
            'price' => 'nullable|numeric|min:0|max:10000',
            'expires_at' => 'nullable|date|after:now',
        ]);

        // Если меняется тип задачи на бесплатный, сбрасываем цену
        if (isset($validated['task_type']) && $validated['task_type'] === 'free') {
            $validated['price'] = null;
        }

        $task->update($validated);

        return response()->json([
            'success' => true,
            'data' => $task->load(['user', 'category']),
            'message' => 'Задача успешно обновлена'
        ]);
    }

    public function destroy(Task $task)
    {
        // Проверяем, что пользователь является создателем задачи
        if ($task->user_id !== Auth::id()) {
            return response()->json(['message' => 'Недостаточно прав для удаления задачи'], 403);
        }

        // Проверяем, что задача можно удалить
        if (!in_array($task->status, ['pending', 'active', 'cancelled'])) {
            return response()->json(['message' => 'Нельзя удалить задачу в текущем статусе'], 400);
        }

        // Мягкое удаление
        $task->delete();

        return response()->json([
            'success' => true,
            'message' => 'Задача успешно удалена'
        ]);
    }

    public function respond(Request $request, Task $task)
    {
        if ($task->user_id === Auth::id()) {
            return response()->json(['message' => 'Нельзя откликнуться на свою задачу'], 403);
        }

        if ($task->status !== 'pending') {
            return response()->json(['message' => 'Задача уже не доступна для откликов'], 400);
        }

        $validated = $request->validate([
            'message' => 'nullable|string|max:1000',
            'proposed_price' => 'nullable|numeric|min:0|max:10000',
        ]);

        // Проверяем, не откликался ли уже пользователь
        if ($task->responses()->where('user_id', Auth::id())->exists()) {
            return response()->json(['message' => 'Вы уже откликались на эту задачу'], 400);
        }

        $response = $task->responses()->create([
            'user_id' => Auth::id(),
            'message' => $validated['message'] ?? null,
            'proposed_price' => $validated['proposed_price'] ?? null,
        ]);

        return response()->json($response->load('user'), 201);
    }

    public function acceptResponse(Task $task, TaskResponse $response)
    {
        if ($task->user_id !== Auth::id()) {
            return response()->json(['message' => 'Недостаточно прав'], 403);
        }

        if ($task->status !== 'pending') {
            return response()->json(['message' => 'Задача уже не доступна'], 400);
        }

        // Начинаем транзакцию
        DB::transaction(function () use ($task, $response) {
            // Обновляем статус задачи
            $task->update([
                'status' => 'in_progress',
                'helper_id' => $response->user_id,
            ]);

            // Обновляем статус отклика
            $response->update(['status' => 'accepted']);

            // Отклоняем остальные отклики
            $task->responses()
                ->where('id', '!=', $response->id)
                ->update(['status' => 'rejected']);
        });

        return response()->json(['message' => 'Отклик принят']);
    }

    public function complete(Request $request, Task $task)
    {
        if ($task->user_id !== Auth::id()) {
            return response()->json(['message' => 'Только создатель задачи может завершить её'], 403);
        }

        if ($task->status !== 'in_progress') {
            return response()->json(['message' => 'Задача не в процессе выполнения'], 400);
        }

        $task->update(['status' => 'completed']);

        // Увеличиваем счетчики
        $task->helper->increment('helpful_tasks');
        $task->user->increment('completed_tasks');

        return response()->json(['message' => 'Задача завершена']);
    }

    public function cancel(Request $request, Task $task)
    {
        if ($task->user_id !== Auth::id()) {
            return response()->json(['message' => 'Только создатель задачи может отменить её'], 403);
        }

        // Проверяем, что задачу можно отменить
        if (!in_array($task->status, ['pending', 'active', 'in_progress'])) {
            return response()->json(['message' => 'Нельзя отменить задачу в текущем статусе'], 400);
        }

        $task->update(['status' => 'cancelled']);

        // Если был помощник, сбрасываем его
        if ($task->helper_id) {
            $task->helper_id = null;
            $task->save();
        }

        // Отклоняем все отклики
        $task->responses()->update(['status' => 'rejected']);

        return response()->json(['message' => 'Задача отменена']);
    }

    public function myTasks(Request $request)
    {
        $tasks = Task::with(['category', 'helper', 'responses.user'])
            ->where('user_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json($tasks);
    }

    public function myResponses(Request $request)
    {
        $responses = TaskResponse::with(['task.user', 'task.category'])
            ->where('user_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json($responses);
    }

    public function myHelping(Request $request)
    {
        $tasks = Task::with(['user', 'category'])
            ->where('helper_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json($tasks);
    }
}