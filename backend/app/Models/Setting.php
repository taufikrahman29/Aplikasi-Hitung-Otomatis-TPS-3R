<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = ['key', 'value'];

    public static function getValue(string $key, ?string $default = null): ?string
    {
        $record = static::query()->where('key', $key)->first();

        return $record?->value ?? $default;
    }

    public static function getAllAsMap(): array
    {
        $defaults = [
            'tps_name' => 'TPS 3R JEMBARMANAH',
            'tps_tagline' => 'Bersih Desa, Sehat Lingkungan',
            'tps_address' => 'Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung',
            'default_waste_name' => 'Limbah Sampah Domestik',
            'default_officer' => 'Tim TPS 3R Jembarmanah',
            'unit_price' => '300000',
        ];

        $stored = static::query()->pluck('value', 'key')->toArray();

        return array_merge($defaults, $stored);
    }
}

