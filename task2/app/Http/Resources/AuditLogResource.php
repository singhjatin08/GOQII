<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AuditLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'action' => $this->action,
            'target_type' => $this->target_type,
            'target_id' => $this->target_id,
            'details' => $this->details,
            'ip_address' => $this->ip_address,
            'created_at' => $this->created_at,
            'actor_name' => $this->actor?->name,
            'actor_email' => $this->actor?->email,
        ];
    }
}
