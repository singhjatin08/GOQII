<?php

return [
    // Lifetime of the Sanctum bearer (access) token. Keep it short.
    'access_ttl_minutes' => (int) env('ACCESS_TOKEN_TTL_MINUTES', 15),

    // Lifetime of the refresh-token cookie (users stay logged in this long if they keep using the app).
    'refresh_ttl_days' => (int) env('REFRESH_TOKEN_TTL_DAYS', 7),
];
