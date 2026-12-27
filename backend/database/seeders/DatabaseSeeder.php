<?php

namespace Database\Seeders;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with admin account and default settings.
     * No dummy transactions are seeded so production starts clean.
     */
    public function run(): void
    {
        $adminEmail = env('ADMIN_EMAIL', 'admin@tps3r.jembarmanah.id');
        $adminPassword = env('ADMIN_PASSWORD', 'Admin123!');

        User::query()->updateOrCreate(
            ['email' => $adminEmail],
            [
                'name' => 'Admin TPS 3R Jembarmanah',
                'password' => Hash::make($adminPassword),
            ]
        );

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
