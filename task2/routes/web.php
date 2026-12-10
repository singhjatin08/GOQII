<?php

use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PageController::class, 'tasks'])->name('tasks');
Route::get('/login', [PageController::class, 'login'])->name('login');
Route::get('/register', [PageController::class, 'register'])->name('register');
Route::get('/admin/users', [PageController::class, 'adminUsers'])->name('admin.users');
Route::get('/admin/audit', [PageController::class, 'auditLog'])->name('admin.audit');
