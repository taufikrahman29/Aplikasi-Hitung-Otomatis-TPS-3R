<?php

namespace App\Services;

use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class MonthlyReportService
{
    private const MONTH_NAMES_ID = [
        1 => 'Januari',
        2 => 'Februari',
        3 => 'Maret',
        4 => 'April',
        5 => 'Mei',
        6 => 'Juni',
        7 => 'Juli',
        8 => 'Agustus',
        9 => 'September',
        10 => 'Oktober',
        11 => 'November',
        12 => 'Desember',
    ];

    public function getMonthName(int $month): string
    {
        return self::MONTH_NAMES_ID[$month] ?? '';
    }

    /**
     * Build the complete monthly report directly from the database
     * filtered by transport_date (tanggal pengangkutan), not created_at.
     */
    public function getMonthlyReport(int $month, int $year): array
    {
        $query = Transaction::query()
            ->whereYear('transport_date', $year)
            ->whereMonth('transport_date', $month);

        $aggregate = (clone $query)
            ->selectRaw('COUNT(*) as total_penarikan, COALESCE(SUM(cator_count), 0) as total_cator, COALESCE(SUM(total_cost), 0) as total_biaya')
            ->first();

        $transactions = (clone $query)
            ->orderBy('transport_date', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        $weeklyBreakdown = $this->buildWeeklyBreakdown($transactions, $month, $year);

        return [
            'month' => $month,
            'year' => $year,
            'month_name' => $this->getMonthName($month),
            'period_label' => $this->getMonthName($month).' '.$year,
            'total_penarikan' => (int) ($aggregate->total_penarikan ?? 0),
            'total_cator' => (int) ($aggregate->total_cator ?? 0),
            'total_biaya' => (int) ($aggregate->total_biaya ?? 0),
            'weekly_breakdown' => $weeklyBreakdown,
            'transactions' => $transactions,
        ];
    }

    private function buildWeeklyBreakdown(Collection $transactions, int $month, int $year): array
    {
        $lastDay = Carbon::createFromDate($year, $month, 1)->endOfMonth()->day;

        $weeks = [
            1 => ['week' => 1, 'label' => 'Minggu 1', 'range' => 'Tgl 1–7', 'total_penarikan' => 0, 'total_cator' => 0, 'total_biaya' => 0],
            2 => ['week' => 2, 'label' => 'Minggu 2', 'range' => 'Tgl 8–14', 'total_penarikan' => 0, 'total_cator' => 0, 'total_biaya' => 0],
            3 => ['week' => 3, 'label' => 'Minggu 3', 'range' => 'Tgl 15–21', 'total_penarikan' => 0, 'total_cator' => 0, 'total_biaya' => 0],
            4 => ['week' => 4, 'label' => 'Minggu 4', 'range' => 'Tgl 22–'.$lastDay, 'total_penarikan' => 0, 'total_cator' => 0, 'total_biaya' => 0],
        ];

        foreach ($transactions as $trx) {
            $day = Carbon::parse($trx->transport_date)->day;
            $weekIndex = min(4, (int) ceil($day / 7));

            $weeks[$weekIndex]['total_penarikan'] += 1;
            $weeks[$weekIndex]['total_cator'] += (int) $trx->cator_count;
            $weeks[$weekIndex]['total_biaya'] += (int) $trx->total_cost;
        }

        return array_values($weeks);
    }
}

