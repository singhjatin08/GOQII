<?php

use App\Models\RefreshToken;
use Illuminate\Support\Facades\Schedule;

// Housekeeping: Sanctum tokens and refresh tokens pile up as sessions are rotated.
Schedule::command('sanctum:prune-expired --hours=24')->daily();
Schedule::call(fn () => RefreshToken::where('expires_at', '<', now()->subDay())->delete())->daily();
