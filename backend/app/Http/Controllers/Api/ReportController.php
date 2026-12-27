<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\Transaction;
use App\Services\MonthlyReportService;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ReportController extends Controller
{
    public function __construct(
        private readonly MonthlyReportService $reportService
    ) {}

    public function dashboard(Request $request): JsonResponse
    {
        $month = (int) $request->query('month', now()->month);
        $year = (int) $request->query('year', now()->year);

        $report = $this->reportService->getMonthlyReport($month, $year);

        $recent = Transaction::query()
            ->orderBy('transport_date', 'desc')
            ->orderBy('id', 'desc')
            ->limit(5)
            ->get();

        return response()->json([
            'month' => $report['month'],
            'year' => $report['year'],
            'month_name' => $report['month_name'],
            'period_label' => $report['period_label'],
            'total_penarikan' => $report['total_penarikan'],
            'total_cator' => $report['total_cator'],
            'total_biaya' => $report['total_biaya'],
            'weekly_breakdown' => $report['weekly_breakdown'],
            'recent_transactions' => $recent,
        ]);
    }

    public function monthly(Request $request): JsonResponse
    {
        $month = (int) $request->query('month', now()->month);
        $year = (int) $request->query('year', now()->year);

        $report = $this->reportService->getMonthlyReport($month, $year);

        return response()->json($report);
    }

    public function monthlyPdf(Request $request): Response
    {
        $month = (int) $request->query('month', now()->month);
        $year = (int) $request->query('year', now()->year);

        $report = $this->reportService->getMonthlyReport($month, $year);
        $settings = Setting::getAllAsMap();

        $pdf = Pdf::loadView('pdf.monthly_report', [
            'report' => $report,
            'settings' => $settings,
        ])->setPaper('a4', 'portrait');

        $filename = sprintf('Laporan_Bulanan_%s_%d.pdf', str_replace(' ', '_', $report['month_name']), $year);

        return $pdf->download($filename);
    }

    public function monthlyExcel(Request $request): Response
    {
        $month = (int) $request->query('month', now()->month);
        $year = (int) $request->query('year', now()->year);

        $report = $this->reportService->getMonthlyReport($month, $year);
        $settings = Setting::getAllAsMap();

        $html = view('exports.monthly_report_excel', [
            'report' => $report,
            'settings' => $settings,
            'generatedAt' => Carbon::now()->format('d/m/Y H:i'),
        ])->render();

        $filename = sprintf('Laporan_Bulanan_%s_%d.xls', str_replace(' ', '_', $report['month_name']), $year);

        return response($html, 200, [
            'Content-Type' => 'application/vnd.ms-excel; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
            'Cache-Control' => 'max-age=0',
        ]);
    }
}

