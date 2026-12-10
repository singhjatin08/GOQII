<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/** Owners can act on their own tasks; admins can act on any task. Anything else is a 403. */
class TaskPolicy
{
    public function view(User $user, Task $task): Response
    {
        return $this->ownerOrAdmin($user, $task);
    }

    public function update(User $user, Task $task): Response
    {
        return $this->ownerOrAdmin($user, $task);
    }

    public function delete(User $user, Task $task): Response
    {
        return $this->ownerOrAdmin($user, $task);
    }

    private function ownerOrAdmin(User $user, Task $task): Response
    {
        return ($user->isAdmin() || (int) $task->user_id === (int) $user->id)
            ? Response::allow()
            : Response::deny('You do not have access to this task');
    }
}
