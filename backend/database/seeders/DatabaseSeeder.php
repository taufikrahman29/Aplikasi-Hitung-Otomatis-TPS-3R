<?php

namespace Database\Seeders;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with authorized admin accounts and default settings.
     * No dummy transactions are seeded so production starts clean.
     */
    public function run(): void
    {
        $admins = [
            [
                'name' => 'Ridwan Nur Rohman',
                'phone' => '082319000239',
                'email' => 'ridwan@tps3r.jembarmanah.id',
                'password' => 'Ridwan3R#2026',
            ],
            [
                'name' => 'Asep Hendra Pamungkas',
                'phone' => '089346245897',
                'email' => 'asep@tps3r.jembarmanah.id',
                'password' => 'Asep3R#2026',
            ],
            [
                'name' => 'M Yakub',
                'phone' => '088971458865',
                'email' => 'yakub@tps3r.jembarmanah.id',
                'password' => 'Yakub3R#2026',
            ],
            [
                'name' => 'Taufik',
                'phone' => '082214139962',
                'email' => 'taufik@tps3r.jembarmanah.id',
                'password' => 'Taufik3R#2026',
            ],
            [
                'name' => 'Admin TPS 3R Jembarmanah',
                'phone' => null,
                'email' => env('ADMIN_EMAIL', 'admin@tps3r.jembarmanah.id'),
                'password' => env('ADMIN_PASSWORD', 'Admin123!'),
            ],
        ];

        foreach ($admins as $admin) {
            User::query()->updateOrCreate(
                ['email' => $admin['email']],
                [
                    'name' => $admin['name'],
                    'phone' => $admin['phone'],
                    'password' => Hash::make($admin['password']),
                ]
            );
        }

        $defaults = [
            'tps_name' => 'TPS 3R JEMBARMANAH',
            'tps_tagline' => 'Bersih Desa, Sehat Lingkungan',
            'tps_address' => 'Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung',
            'default_waste_name' => 'Limbah Sampah Domestik',
            'default_officer' => 'Tim TPS 3R Jembarmanah',
            'unit_price' => '300000',
        ];

        foreach ($defaults as $key => $value) {
            Setting::query()->firstOrCreate(
                ['key' => $key],
                ['value' => $value]
            );
        }
    }
}
