<?php

namespace App\Services;

use App\Http\Resources\UserResource;
use App\Models\RefreshToken;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Cookie;

/**
 * Access token  = short-lived Sanctum bearer token (returned in the JSON body, kept in memory by the SPA).
 * Refresh token = random opaque value in an httpOnly cookie, stored only as a SHA-256 hash, rotated on every use.
 *
 * The cookie is not encrypted by Laravel because the `api` middleware group has no EncryptCookies;
 * that is fine, it's an unguessable random value and only its hash is stored.
 */
class SessionService
{
    public const COOKIE = 'refresh_token';
    private const COOKIE_PATH = '/api/auth';   // browser only sends it to the auth endpoints

    /** Create a new session for the user and build the JSON response (+ refresh cookie). */
    public function respond(User $user, int $status = 200): JsonResponse
    {
        $raw = bin2hex(random_bytes(32));
        $refreshMinutes = (int) config('tokens.refresh_ttl_days') * 1440;
        $accessMinutes = (int) config('tokens.access_ttl_minutes');

        RefreshToken::create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $raw),
            'expires_at' => now()->addMinutes($refreshMinutes),
        ]);

        $access = $user->createToken('access', ['*'], now()->addMinutes($accessMinutes))->plainTextToken;

        return response()->json([
            'user' => (new UserResource($user))->resolve(),
            'access_token' => $access,
            'expires_in' => $accessMinutes * 60,
        ], $status)->withCookie(
            cookie(self::COOKIE, $raw, $refreshMinutes, self::COOKIE_PATH, null, app()->isProduction(), true, false, 'lax')
        );
    }

    /**
     * Validate and consume a refresh token. Returns the user, or null if invalid/expired/reused.
     * Presenting an already-rotated token is treated as theft: every session for that user is revoked.
     */
    public function rotate(?string $raw): ?User
    {
        if (! $raw) {
            return null;
        }

        return DB::transaction(function () use ($raw) {
            $row = RefreshToken::where('token_hash', hash('sha256', $raw))->lockForUpdate()->first();
            if (! $row) {
                return null;
            }
            if ($row->revoked_at !== null) {
                RefreshToken::where('user_id', $row->user_id)->whereNull('revoked_at')->update(['revoked_at' => now()]);
                return null;
            }
            if ($row->expires_at->isPast()) {
                return null;
            }

            $user = User::where('id', $row->user_id)->where('is_active', true)->first();
            if (! $user) {
                return null;
            }

            $row->update(['revoked_at' => now()]);
            return $user;
        });
    }

    public function revokeRefreshToken(?string $raw): void
    {
        if ($raw) {
            RefreshToken::where('token_hash', hash('sha256', $raw))->whereNull('revoked_at')->update(['revoked_at' => now()]);
        }
    }

    /** Kill every refresh token and access token a user has (used when deactivating an account). */
    public function revokeAll(User $user): void
    {
        RefreshToken::where('user_id', $user->id)->whereNull('revoked_at')->update(['revoked_at' => now()]);
        $user->tokens()->delete();
    }

    public function forgetCookie(): Cookie
    {
        return cookie()->forget(self::COOKIE, self::COOKIE_PATH);
    }
}
