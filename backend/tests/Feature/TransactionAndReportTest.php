<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class TransactionAndReportTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): User
    {
        $admin = User::query()->create([
            'name' => 'Admin TPS 3R',
            'email' => 'admin@tps3r.jembarmanah.id',
            'password' => Hash::make('Admin123!'),
        ]);

        $this->actingAs($admin, 'sanctum');

        return $admin;
    }

    public function test_admin_can_login_with_valid_credentials(): void
    {
        User::query()->create([
            'name' => 'Ridwan Nur Rohman',
            'email' => 'ridwan@tps3r.jembarmanah.id',
            'phone' => '082319000239',
            'password' => Hash::make('Ridwan3R#2026'),
        ]);

        $response = $this->postJson('/api/login', [
            'login' => '082319000239',
            'password' => 'Ridwan3R#2026',
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'phone']]);
    }

    public function test_monthly_report_calculates_cator_penarikan_total_and_backdated_correctly(): void
    {
        $this->actingAsAdmin();

        // Prompt example for December 2026:
        // 1 Des: 1x Cator = Rp300.000
        // 3 Des: 2x Cator = Rp600.000
        // 7 Des: 1x Cator = Rp300.000
        // 10 Des: 3x Cator = Rp900.000
        $entries = [
            ['transport_date' => '2026-12-01', 'cator_count' => 1],
            ['transport_date' => '2026-12-03', 'cator_count' => 2],
            ['transport_date' => '2026-12-07', 'cator_count' => 1],
            ['transport_date' => '2026-12-10', 'cator_count' => 3],
        ];

        foreach ($entries as $entry) {
            $this->postJson('/api/transactions', [
                'transport_date' => $entry['transport_date'],
                'waste_name' => 'Limbah Sampah Domestik',
                'cator_count' => $entry['cator_count'],
            ])->assertStatus(201);
        }

        // Add a backdated transaction for November 2026 — must NOT appear in December 2026 report
        $this->postJson('/api/transactions', [
            'transport_date' => '2026-11-25',
            'waste_name' => 'Limbah Sampah Domestik',
            'cator_count' => 2,
        ])->assertStatus(201);

        $decReport = $this->getJson('/api/reports/monthly?month=12&year=2026');
        $decReport->assertStatus(200)
            ->assertJson([
                'month' => 12,
                'year' => 2026,
                'total_penarikan' => 4,
                'total_cator' => 7,
                'total_biaya' => 2100000,
            ]);

        $weekly = $decReport->json('weekly_breakdown');
        $this->assertEquals(3, $weekly[0]['total_penarikan']); // Dec 1, 3, 7 -> Minggu 1
        $this->assertEquals(4, $weekly[0]['total_cator']);
        $this->assertEquals(1, $weekly[1]['total_penarikan']); // Dec 10 -> Minggu 2
        $this->assertEquals(3, $weekly[1]['total_cator']);

        // November report must contain the backdated transaction
        $this->getJson('/api/reports/monthly?month=11&year=2026')
            ->assertStatus(200)
            ->assertJson([
                'total_penarikan' => 1,
                'total_cator' => 2,
                'total_biaya' => 600000,
            ]);
    }

    public function test_invoice_pdf_and_monthly_exports_work(): void
    {
        $this->actingAsAdmin();

        $created = $this->postJson('/api/transactions', [
            'transport_date' => '2026-12-20',
            'waste_name' => 'Limbah Sampah Domestik',
            'cator_count' => 2,
        ])->assertStatus(201);

        $id = $created->json('data.id');

        $this->get('/api/transactions/'.$id.'/invoice')
            ->assertStatus(200)
            ->assertHeader('content-type', 'application/pdf');

        $this->get('/api/reports/monthly/pdf?month=12&year=2026')
            ->assertStatus(200)
            ->assertHeader('content-type', 'application/pdf');

        $this->get('/api/reports/monthly/excel?month=12&year=2026')
            ->assertStatus(200);
    }
}

