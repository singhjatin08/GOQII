<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\SessionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function register(RegisterRequest $request, SessionService $sessions): JsonResponse
    {
        // Self-registration can only ever create a regular user (role is not mass-assignable).
        $user = User::create([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'password' => Hash::make($request->validated('password')),   // bcrypt via password_hash()
        ]);

        return $sessions->respond($user, 201);
    }

    public function login(LoginRequest $request, SessionService $sessions): JsonResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        // Always run a hash check (against a dummy hash for unknown emails) so timing doesn't reveal which emails exist.
        $valid = Hash::check($request->validated('password'), $user?->password ?? Hash::make(Str::random(16)));

        if (! $user || ! $valid || ! $user->is_active) {
            return response()->json(['message' => 'Invalid email or password'], 401);
        }

        if (Hash::needsRehash($user->password)) {
            $user->forceFill(['password' => Hash::make($request->validated('password'))])->save();
        }

        return $sessions->respond($user);
    }

    public function refresh(Request $request, SessionService $sessions): JsonResponse
    {
        $user = $sessions->rotate($request->cookie(SessionService::COOKIE));

        if (! $user) {
            return response()->json(['message' => 'Session expired, please log in again'], 401)
                ->withCookie($sessions->forgetCookie());
        }

        return $sessions->respond($user);
    }

    public function logout(Request $request, SessionService $sessions): Response
    {
        $sessions->revokeRefreshToken($request->cookie(SessionService::COOKIE));

        // If a (possibly still valid) access token came along, revoke it too.
        $token = $request->user('sanctum')?->currentAccessToken();
        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }

        return response()->noContent()->withCookie($sessions->forgetCookie());
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => (new UserResource($request->user()))->resolve()]);
    }
}
