<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        try {
            $query = Category::query();
            
            // Если нужны только активные категории
            if ($request->has('active_only') && $request->boolean('active_only')) {
                $query->active();
            }
            
            // Сортировка
            $query->ordered();
            
            $categories = $query->get();
            
            return response()->json([
                'success' => true,
                'data' => $categories,
                'message' => 'Категории успешно восстановлены'
            ], 200);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Ошибка восстановления категории, скоро мы все поправим!',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Этот метод должен быть защищен middleware admin
        $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:categories',
            'icon' => 'nullable|string|max:50',
            'color' => 'nullable|string|max:7',
            'active' => 'boolean',
            'order' => 'integer',
        ]);
        
        try {
            $category = Category::create($request->all());
            
            return response()->json([
                'success' => true,
                'data' => $category,
                'message' => 'Категория успешно создана'
            ], 201);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Ошибка создания категории, скоро мы все поправим!',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $category = Category::with(['tasks' => function($query) {
                $query->where('status', 'active')->orderBy('created_at', 'desc');
            }])->findOrFail($id);
            
            return response()->json([
                'success' => true,
                'data' => $category,
                'message' => 'Категория успешно восстановлена'
            ], 200);
            
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Категория не найдена'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Ошибка восстановления категории, скоро мы все поправим!',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        // Этот метод должен быть защищен middleware admin
        $request->validate([
            'name' => 'sometimes|string|max:255',
            'slug' => 'sometimes|string|max:255|unique:categories,slug,' . $id,
            'icon' => 'nullable|string|max:50',
            'color' => 'nullable|string|max:7',
            'active' => 'boolean',
            'order' => 'integer',
        ]);
        
        try {
            $category = Category::findOrFail($id);
            $category->update($request->all());
            
            return response()->json([
                'success' => true,
                'data' => $category,
                'message' => 'Категория успешно обновлена'
            ], 200);
            
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Категория не найдена'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Ошибка обновления категории',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        // Этот метод должен быть защищен middleware admin
        try {
            $category = Category::findOrFail($id);
            
            // Проверяем, есть ли связанные задачи
            if ($category->tasks()->exists()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Нельзя удалить категорию с связанными задачами'
                ], 400);
            }
            
            $category->delete();
            
            return response()->json([
                'success' => true,
                'message' => 'Категория успешно удалена'
            ], 200);
            
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Категория не найдена'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Ошибка удаления категории, скоро мы все поправим!',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function showBySlug(string $slug)
    {
        try {
            $category = Category::with(['tasks' => function($query) {
                $query->where('status', 'active')->orderBy('created_at', 'desc');
            }])->where('slug', $slug)->firstOrFail();
            
            return response()->json([
                'success' => true,
                'data' => $category,
                'message' => 'Категория успешно восстановлена'
            ], 200);
            
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Категория не найдена'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Ошибка восстановления категории, скоро мы все поправим!',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}