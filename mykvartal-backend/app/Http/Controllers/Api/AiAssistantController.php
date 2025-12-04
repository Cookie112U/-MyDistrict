<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiAssistantController extends Controller
{
    private function callYandexGPT($prompt, $maxTokens = 200)
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'Api-Key ' . env('YANDEX_GPT_API_KEY'),
                'Content-Type' => 'application/json',
            ])->post('https://llm.api.cloud.yandex.net/foundationModels/v1/completion', [
                'modelUri' => 'gpt://' . env('YANDEX_GPT_FOLDER_ID') . '/yandexgpt-lite',
                'completionOptions' => [
                    'stream' => false,
                    'temperature' => 0.6,
                    'maxTokens' => $maxTokens,
                ],
                'messages' => [
                    [
                        'role' => 'system',
                        'text' => 'Ты помощник для сервиса соседской взаимопомощи "МойКвартал". Помогай пользователям правильно формулировать задачи.'
                    ],
                    [
                        'role' => 'user',
                        'text' => $prompt
                    ]
                ]
            ]);

            if ($response->successful()) {
                $data = $response->json();
                return $data['result']['alternatives'][0]['message']['text'] ?? null;
            }

            Log::error('Yandex GPT API error', ['response' => $response->body()]);
            return null;
        } catch (\Exception $e) {
            Log::error('Yandex GPT exception', ['error' => $e->getMessage()]);
            return null;
        }
    }

    public function improveDescription(Request $request)
    {
        $request->validate([
            'text' => 'required|string|max:1000',
        ]);

        $prompt = "Улучши это описание задачи для сервиса соседской помощи, сделай его более понятным и структурированным:\n\n{$request->text}";

        $improvedText = $this->callYandexGPT($prompt);

        if (!$improvedText) {
            return response()->json([
                'original' => $request->text,
                'improved' => $request->text,
                'success' => false,
                'message' => 'Не удалось улучшить текст'
            ]);
        }

        return response()->json([
            'original' => $request->text,
            'improved' => trim($improvedText),
            'success' => true,
        ]);
    }

    public function suggestCategory(Request $request)
    {
        $request->validate([
            'text' => 'required|string|max:1000',
        ]);

        $categories = Category::active()->ordered()->get();
        $categoriesList = $categories->pluck('name')->implode(', ');

        $prompt = "Определи категорию для этой задачи из списка: {$categoriesList}\n\nЗадача: {$request->text}\n\nВерни только название подходящей категории.";

        $suggestedCategory = $this->callYandexGPT($prompt, 50);

        if (!$suggestedCategory) {
            return response()->json([
                'suggested_category' => null,
                'categories' => $categories,
                'success' => false,
            ]);
        }

        // Ищем категорию по названию
        $category = $categories->first(function ($cat) use ($suggestedCategory) {
            return stripos(trim($suggestedCategory), $cat->name) !== false;
        });

        return response()->json([
            'suggested_category' => $category,
            'categories' => $categories,
            'success' => !!$category,
        ]);
    }

    public function suggestTitle(Request $request)
    {
        $request->validate([
            'text' => 'required|string|max:1000',
        ]);

        $prompt = "Придумай краткий и информативный заголовок (до 10 слов) для этой задачи:\n\n{$request->text}";

        $suggestedTitle = $this->callYandexGPT($prompt, 100);

        return response()->json([
            'original' => $request->text,
            'suggested_title' => $suggestedTitle ? trim($suggestedTitle) : null,
            'success' => !!$suggestedTitle,
        ]);
    }

    public function analyzeTask(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:2000',
        ]);

        $prompt = "Проанализируй задачу для сервиса соседской помощи и дай рекомендации:\n\nЗаголовок: {$request->title}\n\nОписание: {$request->description}\n\nРекомендации по: ясности описания, реалистичности, безопасности.";

        $analysis = $this->callYandexGPT($prompt, 300);

        return response()->json([
            'analysis' => $analysis ? trim($analysis) : null,
            'success' => !!$analysis,
        ]);
    }
}