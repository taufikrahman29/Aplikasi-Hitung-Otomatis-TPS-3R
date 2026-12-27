<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Setting::getAllAsMap(),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'tps_name' => ['sometimes', 'string', 'max:255'],
            'tps_tagline' => ['sometimes', 'string', 'max:255'],
            'tps_address' => ['sometimes', 'string', 'max:500'],
            'default_waste_name' => ['sometimes', 'string', 'max:255'],
            'default_officer' => ['sometimes', 'string', 'max:255'],
            'unit_price' => ['sometimes', 'integer', 'min:1000'],
        ]);

        foreach ($validated as $key => $value) {
            Setting::query()->updateOrCreate(
                ['key' => $key],
                ['value' => (string) $value]
            );
        }

        return response()->json([
            'message' => 'Pengaturan berhasil disimpan.',
            'data' => Setting::getAllAsMap(),
        ]);
    }
}

