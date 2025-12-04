<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TelegramController extends Controller
{
    public function connect(Request $request)
    {
        $request->validate([
            'telegram_chat_id' => 'required|string|max:100',
        ]);

        $user = Auth::user();

        // Проверяем chat_id, отправляя тестовое сообщение
        $response = $this->sendTelegramMessage(
            $request->telegram_chat_id,
            "👋 Привет! Это тестовое сообщение от МойКвартал.\nВаш аккаунт успешно подключен к Telegram-уведомлениям."
        );

        if (!$response['success']) {
            return response()->json([
                'message' => 'Не удалось отправить сообщение в Telegram. Проверьте chat_id.',
                'error' => $response['error'] ?? null
            ], 400);
        }

        $user->settings()->update([
            'telegram_chat_id' => $request->telegram_chat_id,
            'telegram_notifications' => true,
        ]);

        return response()->json([
            'message' => 'Telegram успешно подключен',
            'chat_id' => $request->telegram_chat_id,
        ]);
    }

    public function disconnect()
    {
        $user = Auth::user();
        
        $user->settings()->update([
            'telegram_chat_id' => null,
            'telegram_notifications' => false,
        ]);

        return response()->json(['message' => 'Telegram отключен']);
    }

    public function testNotification()
    {
        $user = Auth::user();
        $settings = $user->settings;

        if (!$settings->telegram_chat_id) {
            return response()->json(['message' => 'Telegram не подключен'], 400);
        }

        $response = $this->sendTelegramMessage(
            $settings->telegram_chat_id,
            "🔔 Тестовое уведомление от МойКвартал\n\nЕсли вы видите это сообщение, значит уведомления настроены правильно!"
        );

        if ($response['success']) {
            return response()->json(['message' => 'Тестовое уведомление отправлено']);
        }

        return response()->json([
            'message' => 'Не удалось отправить уведомление',
            'error' => $response['error'] ?? null
        ], 500);
    }

    public function webhook(Request $request)
    {
        Log::info('Telegram webhook received', $request->all());

        $update = $request->all();

        if (isset($update['message'])) {
            $chatId = $update['message']['chat']['id'];
            $text = $update['message']['text'] ?? '';

            // Обработка команд
            switch ($text) {
                case '/start':
                    $this->sendWelcomeMessage($chatId);
                    break;
                case '/help':
                    $this->sendHelpMessage($chatId);
                    break;
                case '/tasks':
                    $this->sendLatestTasks($chatId);
                    break;
                default:
                    $this->sendDefaultResponse($chatId);
            }
        }

        return response()->json(['status' => 'ok']);
    }

    private function sendTelegramMessage($chatId, $text, $parseMode = 'HTML')
    {
        try {
            $response = Http::post('https://api.telegram.org/bot' . env('TELEGRAM_BOT_TOKEN') . '/sendMessage', [
                'chat_id' => $chatId,
                'text' => $text,
                'parse_mode' => $parseMode,
                'disable_web_page_preview' => true,
            ]);

            if ($response->successful()) {
                return ['success' => true];
            }

            Log::error('Telegram API error', ['response' => $response->body()]);
            return ['success' => false, 'error' => $response->body()];

        } catch (\Exception $e) {
            Log::error('Telegram send message exception', ['error' => $e->getMessage()]);
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    private function sendWelcomeMessage($chatId)
    {
        $message = "🌟 <b>Добро пожаловать в МойКвартал!</b>\n\n"
            . "Я помогу вам получать уведомления о новых задачах в вашем районе.\n\n"
            . "Доступные команды:\n"
            . "/help - Показать справку\n"
            . "/tasks - Последние задачи рядом\n\n"
            . "Чтобы подключить уведомления, зайдите в настройки вашего профиля на сайте.";

        $this->sendTelegramMessage($chatId, $message);
    }

    private function sendHelpMessage($chatId)
    {
        $message = "ℹ️ <b>Справка по боту МойКвартал</b>\n\n"
            . "Этот бот отправляет уведомления о:\n"
            . "• Новых задачах в вашем районе\n"
            . "• Откликах на ваши задачи\n"
            . "• Новых сообщениях в чатах\n\n"
            . "Для настройки уведомлений зайдите в раздел 'Настройки' вашего профиля на сайте mykvartal.ru";

        $this->sendTelegramMessage($chatId, $message);
    }

    private function sendLatestTasks($chatId)
    {
        // Находим пользователя по chat_id
        $settings = \App\Models\UserSetting::where('telegram_chat_id', $chatId)->first();
        
        if (!$settings) {
            $this->sendTelegramMessage($chatId, "Сначала подключите ваш аккаунт в настройках профиля на сайте.");
            return;
        }

        $user = $settings->user;
        $tasks = Task::active()
            ->where('location_type', $settings->default_location_type)
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->with('category')
            ->get();

        if ($tasks->isEmpty()) {
            $this->sendTelegramMessage($chatId, "Пока нет активных задач в вашем районе. Зайдите позже!");
            return;
        }

        $message = "📋 <b>Последние задачи в вашем районе:</b>\n\n";
        
        foreach ($tasks as $task) {
            $price = $task->task_type === 'paid' ? "💰 {$task->price} руб." : "🆓 Бесплатно";
            $message .= "• <b>{$task->title}</b>\n";
            $message .= "  Категория: {$task->category->name}\n";
            $message .= "  {$price}\n";
            $message .= "  🔗 mykvartal.ru/tasks/{$task->id}\n\n";
        }

        $this->sendTelegramMessage($chatId, $message);
    }

    private function sendDefaultResponse($chatId)
    {
        $message = "🤖 Я бот МойКвартал.\n\n"
            . "Я умею отправлять уведомления о задачах. Используйте команды:\n"
            . "/start - Начать работу\n"
            . "/help - Показать справку\n"
            . "/tasks - Последние задачи";

        $this->sendTelegramMessage($chatId, $message);
    }
}