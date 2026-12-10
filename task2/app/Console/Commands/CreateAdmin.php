<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\SessionService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class CreateAdmin extends Command
{
    protected $signature = 'app:create-admin {name} {email} {password}';

    protected $description = 'Create an admin user or promote an existing account and set its password';

    public function handle(SessionService $sessions): int
    {
        $v = Validator::make($this->arguments(), [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'max:72'],
        ]);
        if ($v->fails()) {
            foreach ($v->errors()->all() as $error) {
                $this->error($error);
            }
            return self::FAILURE;
        }

        $email = strtolower(trim($this->argument('email')));
        $user = User::where('email', $email)->first();

        if ($user) {
            $user->forceFill([
                'role' => User::ROLE_ADMIN,
                'is_active' => true,
                'password' => Hash::make($this->argument('password')),
            ])->save();
            $sessions->revokeAll($user);
            $this->info("Existing user promoted to admin and password updated: {$email}");
            return self::SUCCESS;
        }

        $user = new User(['name' => $this->argument('name'), 'email' => $email, 'password' => Hash::make($this->argument('password'))]);
        $user->forceFill(['role' => User::ROLE_ADMIN])->save();
        $this->info("Admin created: {$email}");

        return self::SUCCESS;
    }
}
