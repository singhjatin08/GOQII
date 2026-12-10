<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\AuditLogResource;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $logs = AuditLog::with('actor:id,name,email')
            ->latest('id')
            ->offset(max(0, (int) $request->query('offset', 0)))
            ->limit(min(200, max(1, (int) $request->query('limit', 100))))
            ->get();

        return response()->json(['logs' => AuditLogResource::collection($logs)]);
    }
}
