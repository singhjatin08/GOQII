<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\SessionService;
use Illuminate\Http\JsonResponse;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::withCount('tasks')->orderBy('id')->get();

        return response()->json(['users' => UserResource::collection($users)]);
    }

    public function update(UpdateUserRequest $request, User $user, SessionService $sessions): JsonResponse
    {
        $admin = $request->user();
        $changes = $request->validated();

        if (! $changes) {
            abort(422, 'Nothing to update');
        }

        // Stop an admin from locking themselves out.
        if ($user->is($admin) && (
            (isset($changes['role']) && $changes['role'] !== User::ROLE_ADMIN) ||
            (isset($changes['is_active']) && ! $changes['is_active'])
        )) {
            abort(422, 'You cannot demote or deactivate your own account');
        }

        $before = collect($changes)->mapWithKeys(fn ($v, $k) => [$k => $user->{$k}])->all();
        $user->forceFill($changes)->save();

        if (array_key_exists('is_active', $changes) && ! $changes['is_active']) {
            $sessions->revokeAll($user);   // lock them out right now
        }

        AuditLogger::record($admin, 'user.update', 'user', $user->id, ['from' => $before, 'to' => $changes]);

        return response()->json(['user' => (new UserResource($user))->resolve()]);
    }
}
