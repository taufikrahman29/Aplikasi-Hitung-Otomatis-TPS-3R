<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\Transaction;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $month = (int) $request->query('month', now()->month);
        $year = (int) $request->query('year', now()->year);
        $search = trim((string) $request->query('search', ''));

        $query = Transaction::query()
            ->whereYear('transport_date', $year)
            ->whereMonth('transport_date', $month);

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhere('waste_name', 'like', "%{$search}%")
                    ->orWhere('officer_name', 'like', "%{$search}%");
            });
        }

        $summary = (clone $query)
            ->selectRaw('COUNT(*) as total_penarikan, COALESCE(SUM(cator_count), 0) as total_cator, COALESCE(SUM(total_cost), 0) as total_biaya')
            ->first();

        $transactions = $query
            ->orderBy('transport_date', 'desc')
            ->orderBy('id', 'desc')
            ->get();

        return response()->json([
            'month' => $month,
            'year' => $year,
            'summary' => [
                'total_penarikan' => (int) ($summary->total_penarikan ?? 0),
                'total_cator' => (int) ($summary->total_cator ?? 0),
                'total_biaya' => (int) ($summary->total_biaya ?? 0),
            ],
            'data' => $transactions,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'transport_date' => ['required', 'date'],
            'waste_name' => ['required', 'string', 'max:255'],
            'cator_count' => ['required', 'integer', 'min:1', 'max:3'],
            'officer_name' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $unitPrice = (int) Setting::getValue('unit_price', (string) Transaction::DEFAULT_UNIT_PRICE);
        if ($unitPrice <= 0) {
            $unitPrice = Transaction::DEFAULT_UNIT_PRICE;
        }

        $catorCount = (int) $validated['cator_count'];
        $totalCost = $catorCount * $unitPrice;
        $transportDate = Carbon::parse($validated['transport_date'])->format('Y-m-d');

        $transaction = DB::transaction(function () use ($validated, $transportDate, $catorCount, $unitPrice, $totalCost, $request) {
            $invoiceNumber = $this->generateInvoiceNumber($transportDate);

            return Transaction::query()->create([
                'invoice_number' => $invoiceNumber,
                'transport_date' => $transportDate,
                'waste_name' => trim($validated['waste_name']),
                'cator_count' => $catorCount,
                'unit_price' => $unitPrice,
                'total_cost' => $totalCost,
                'officer_name' => trim($validated['officer_name'] ?? '') ?: (Setting::getValue('default_officer') ?? 'Tim TPS 3R Jembarmanah'),
                'notes' => $validated['notes'] ?? null,
                'created_by' => $request->user()?->id,
            ]);
        });

        return response()->json([
            'message' => 'Transaksi berhasil disimpan.',
            'data' => $transaction,
        ], 201);
    }

    public function show(Transaction $transaction): JsonResponse
    {
        return response()->json([
            'data' => $transaction,
        ]);
    }

    public function update(Request $request, Transaction $transaction): JsonResponse
    {
        $validated = $request->validate([
            'transport_date' => ['required', 'date'],
            'waste_name' => ['required', 'string', 'max:255'],
            'cator_count' => ['required', 'integer', 'min:1', 'max:3'],
            'officer_name' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $catorCount = (int) $validated['cator_count'];
        $unitPrice = (int) $transaction->unit_price ?: Transaction::DEFAULT_UNIT_PRICE;

        $transaction->update([
            'transport_date' => Carbon::parse($validated['transport_date'])->format('Y-m-d'),
            'waste_name' => trim($validated['waste_name']),
            'cator_count' => $catorCount,
            'total_cost' => $catorCount * $unitPrice,
            'officer_name' => trim($validated['officer_name'] ?? '') ?: $transaction->officer_name,
            'notes' => $validated['notes'] ?? null,
        ]);

        return response()->json([
            'message' => 'Transaksi berhasil diperbarui.',
            'data' => $transaction->fresh(),
        ]);
    }

    public function destroy(Transaction $transaction): JsonResponse
    {
        $transaction->delete();

        return response()->json([
            'message' => 'Transaksi berhasil dihapus.',
        ]);
    }

    public function invoicePdf(Transaction $transaction): Response
    {
        $settings = Setting::getAllAsMap();

        $pdf = Pdf::loadView('pdf.invoice', [
            'transaction' => $transaction,
            'settings' => $settings,
        ])->setPaper('a4', 'portrait');

        $filename = 'Invoice_'.$transaction->invoice_number.'.pdf';

        return $pdf->download($filename);
    }

    private function generateInvoiceNumber(string $transportDate): string
    {
        $datePrefix = Carbon::parse($transportDate)->format('Ymd');
        $prefix = 'INV-'.$datePrefix.'-';

        $latest = Transaction::query()
            ->where('invoice_number', 'like', $prefix.'%')
            ->orderByDesc('invoice_number')
            ->first();

        $nextSeq = 1;
        if ($latest) {
            $parts = explode('-', $latest->invoice_number);
            $lastSeq = (int) end($parts);
            $nextSeq = $lastSeq + 1;
        }

        return $prefix.str_pad((string) $nextSeq, 3, '0', STR_PAD_LEFT);
    }
}

