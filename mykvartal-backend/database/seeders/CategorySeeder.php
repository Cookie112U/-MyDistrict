<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            ['name' => 'Ремонт и дом', 'slug' => 'repair', 'icon' => 'tools', 'color' => '#4A6FA5', 'order' => 1],
            ['name' => 'Технологии', 'slug' => 'tech', 'icon' => 'laptop', 'color' => '#2E8B57', 'order' => 2],
            ['name' => 'Животные', 'slug' => 'animals', 'icon' => 'paw', 'color' => '#FF7E36', 'order' => 3],
            ['name' => 'Обучение', 'slug' => 'education', 'icon' => 'book-open', 'color' => '#6F42C1', 'order' => 4],
            ['name' => 'Транспорт', 'slug' => 'transport', 'icon' => 'car', 'color' => '#20C997', 'order' => 5],
            ['name' => 'Отдам даром', 'slug' => 'free', 'icon' => 'gift', 'color' => '#E83E8C', 'order' => 6],
            ['name' => 'Бытовые услуги', 'slug' => 'household', 'icon' => 'home', 'color' => '#17A2B8', 'order' => 7],
            ['name' => 'Консультации', 'slug' => 'consultation', 'icon' => 'message-circle', 'color' => '#FFC107', 'order' => 8],
            ['name' => 'Сад и огород', 'slug' => 'garden', 'icon' => 'leaf', 'color' => '#28A745', 'order' => 9],
            ['name' => 'Красота и здоровье', 'slug' => 'beauty', 'icon' => 'heart', 'color' => '#DC3545', 'order' => 10],
        ];
        $tasks = [
            ['name' => 'Помощь в ремонте', 'slug' => 'repair-help', 'icon' => 'tools', 'color' => '#4A6FA5', 'order' => 1],
            ['name' => 'Программирование', 'slug' => 'programming', 'icon' => 'laptop', 'color' => '#2E8B57', 'order' => 2],
            ['name' => 'Кормление животных', 'slug' => 'pet-feeding', 'icon' => 'paw', 'color' => '#FF7E36', 'order' => 3],
        ];

        foreach ($categories as $category) {
            \App\Models\Category::create($category);
        }
    }
}
