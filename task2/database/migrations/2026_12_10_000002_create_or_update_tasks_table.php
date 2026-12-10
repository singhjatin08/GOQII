<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Works both on a fresh database and on one that already has a `tasks` table from Task 1:
 * it either creates the table, or just adds the owner column to the existing one.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('tasks')) {
            Schema::create('tasks', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->string('title');
                $table->text('description')->nullable();
                $table->string('status', 20)->default('todo');
                $table->timestamps();
            });
            return;
        }

        if (! Schema::hasColumn('tasks', 'user_id')) {
            // Nullable so existing rows survive; assign owners afterwards (see README).
            Schema::table('tasks', function (Blueprint $table) {
                $table->foreignId('user_id')->nullable()->after('id')->constrained()->cascadeOnDelete();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
