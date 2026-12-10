<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class TaskController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $tasks = Task::with('user:id,name,email')
            ->visibleTo($user)                                   // users: own tasks only. admins: everything.
            ->when($user->isAdmin() && $request->filled('user_id'), fn ($q) => $q->where('user_id', (int) $request->query('user_id')))
            ->when(in_array($request->query('status'), Task::STATUSES, true), fn ($q) => $q->where('status', $request->query('status')))
            ->latest('id')
            ->get();

        return response()->json(['tasks' => TaskResource::collection($tasks)]);
    }

    public function show(Task $task): JsonResponse
    {
        Gate::authorize('view', $task);                          // 403 if not owner/admin (404 already handled by route binding)

        return response()->json(['task' => new TaskResource($task->load('user'))]);
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $user = $request->user();
        $ownerId = (int) $request->validated('user_id', $user->id);

        if ($ownerId !== (int) $user->id) {
            abort_unless($user->isAdmin(), 403, 'You can only create tasks for yourself');
        }

        $task = Task::create([
            'user_id' => $ownerId,
            'title' => $request->validated('title'),
            'description' => $request->validated('description'),
            'status' => $request->validated('status', 'todo'),
        ]);

        if ($ownerId !== (int) $user->id) {
            AuditLogger::record($user, 'task.create', 'task', $task->id, ['owner_id' => $ownerId]);
        }

        return response()->json(['task' => new TaskResource($task->load('user'))], 201);
    }

    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        Gate::authorize('update', $task);

        $user = $request->user();
        $data = $request->safe()->only(['title', 'description', 'status', 'user_id']);
        $originalOwner = (int) $task->user_id;

        if (isset($data['user_id']) && (int) $data['user_id'] !== $originalOwner) {
            abort_unless($user->isAdmin(), 403, 'Only admins can reassign tasks');
        }

        $task->update($data);

        if ($user->isAdmin() && $originalOwner !== (int) $user->id) {
            AuditLogger::record($user, 'task.update', 'task', $task->id, [
                'owner_id' => $originalOwner,
                'changed' => array_keys($data),
            ]);
        }

        return response()->json(['task' => new TaskResource($task->load('user'))]);
    }

    public function destroy(Request $request, Task $task): Response
    {
        Gate::authorize('delete', $task);

        $user = $request->user();
        $ownerId = (int) $task->user_id;
        $title = $task->title;
        $task->delete();

        if ($user->isAdmin() && $ownerId !== (int) $user->id) {
            AuditLogger::record($user, 'task.delete', 'task', $task->id, ['owner_id' => $ownerId, 'title' => $title]);
        }

        return response()->noContent();
    }
}
