<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    public const STATUSES = ['todo', 'in_progress', 'done'];

    protected $fillable = ['user_id', 'title', 'description', 'status'];

    protected $attributes = ['status' => 'todo'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Admins see every task; everyone else only their own. */
    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        return $user->isAdmin() ? $query : $query->where('user_id', $user->id);
    }
}
