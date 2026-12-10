<?php

use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

// ---- Public auth endpoints (refresh/logout authenticate via the httpOnly cookie) ----
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('refresh', [AuthController::class, 'refresh'])->middleware('throttle:30,1');
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('me', [AuthController::class, 'me'])->middleware(['auth:sanctum', 'active']);
});

// ---- Everything below requires a valid access token (401 otherwise) ----
Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::apiResource('tasks', TaskController::class);          // ownership enforced by TaskPolicy (403)

    Route::prefix('admin')->middleware('admin')->group(function () {   // admin role required (403)
        Route::get('users', [UserController::class, 'index']);
        Route::patch('users/{user}', [UserController::class, 'update']);
        Route::get('audit-logs', [AuditLogController::class, 'index']);
    });
});
