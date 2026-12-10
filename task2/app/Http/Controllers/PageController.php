<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function tasks(): Response
    {
        return Inertia::render('Tasks');
    }

    public function login(): Response
    {
        return Inertia::render('Login');
    }

    public function register(): Response
    {
        return Inertia::render('Register');
    }

    public function adminUsers(): Response
    {
        return Inertia::render('AdminUsers');
    }

    public function auditLog(): Response
    {
        return Inertia::render('AuditLog');
    }
}
