<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;

class AuditLogger
{
    public static function record(User $actor, string $action, string $targetType, int $targetId, array $details = []): void
    {
        AuditLog::create([
            'actor_id' => $actor->id,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'details' => $details ?: null,
            'ip_address' => request()->ip(),
        ]);
    }
}
