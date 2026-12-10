<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is behind the `admin` middleware
    }

    public function rules(): array
    {
        return [
            'role' => ['sometimes', Rule::in([User::ROLE_USER, User::ROLE_ADMIN])],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
