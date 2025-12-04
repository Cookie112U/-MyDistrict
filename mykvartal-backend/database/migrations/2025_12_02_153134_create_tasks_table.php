<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('category_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('description');
            $table->enum('location_type', ['house', 'block', 'city']);
            $table->string('address')->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->enum('task_type', ['free', 'paid', 'exchange']);
            $table->decimal('price', 10, 2)->nullable();
            $table->enum('status', ['pending', 'active', 'in_progress', 'completed', 'cancelled'])->default('pending');
            $table->foreignId('helper_id')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('expires_at')->nullable();
            $table->integer('views')->default(0);
            $table->softDeletes();
            $table->timestamps();
            $table->index(['latitude', 'longitude']);
            $table->index(['location_type', 'status']);
            $table->index(['task_type', 'status']);
            $table->fullText(['title', 'description']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
