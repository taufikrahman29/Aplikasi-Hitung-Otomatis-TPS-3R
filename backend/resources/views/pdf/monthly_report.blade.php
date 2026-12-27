<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Bulanan {{ $report['period_label'] }}</title>
    <style>
        * { box-sizing: border-box; font-family: DejaVu Sans, Arial, sans-serif; }
        body { margin: 0; padding: 24px; color: #1e293b; font-size: 11px; }
        .header { border-bottom: 2px solid #0d3b7a; padding-bottom: 10px; margin-bottom: 16px; }
        .brand-title { font-size: 18px; font-weight: bold; color: #0d3b7a; margin: 0; }
        .brand-sub { font-size: 10.5px; color: #15803d; margin: 2px 0; }
        .brand-addr { font-size: 9.5px; color: #475569; margin: 0; }
        .report-title {
            background-color: #0d3b7a;
            color: #ffffff;
            padding: 10px 14px;
            border-radius: 6px;
            margin-bottom: 16px;
        }
        .report-title h2 { margin: 0; font-size: 14px; }
        .report-title p { margin: 3px 0 0; font-size: 10.5px; opacity: 0.9; }
        .summary-table { width: 100%; border-collapse: separate; border-spacing: 8px 0; margin: 0 -8px 16px; }
        .summary-card {
            background-color: #f1f5f9;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 10px 12px;
            width: 33.33%;
            text-align: center;
        }
        .summary-card.green { background-color: #dcfce7; border-color: #86efac; }
        .summary-label { font-size: 9.5px; color: #475569; text-transform: uppercase; margin-bottom: 4px; }
        .summary-value { font-size: 15px; font-weight: bold; color: #0d3b7a; }
        .summary-card.green .summary-value { color: #15803d; }
        h3 { font-size: 12px; color: #0d3b7a; margin: 14px 0 6px; }
        table.data-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        table.data-table th {
            background-color: #0d3b7a;
            color: #ffffff;
            padding: 7px 8px;
            text-align: left;
            font-size: 10px;
            border: 1px solid #0d3b7a;
        }
        table.data-table td {
            padding: 6px 8px;
            border: 1px solid #cbd5e1;
            font-size: 10.5px;
        }
        table.data-table tr:nth-child(even) td { background-color: #f8fafc; }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .grand-total {
            background-color: #dcfce7;
            border: 1px solid #86efac;
            border-radius: 6px;
            padding: 10px 14px;
            margin-top: 8px;
            font-size: 12px;
            font-weight: bold;
            color: #15803d;
        }
        .footer { margin-top: 28px; text-align: right; font-size: 10px; color: #475569; }
    </style>
</head>
<body>
    @php
        $monthsShort = [
            1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
            5 => 'Mei', 6 => 'Jun', 7 => 'Jul', 8 => 'Agu',
            9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des',
        ];
    @endphp

    <div class="header">
        <table style="width: 100%; border-collapse: collapse;">
            <tr>
                @if(file_exists(public_path('logo-tps3r.png')))
                <td style="width: 62px; vertical-align: middle;">
                    <img src="{{ public_path('logo-tps3r.png') }}" alt="Logo TPS 3R" style="width: 52px; height: 52px; border-radius: 10px;" />
                </td>
                @endif
                <td style="vertical-align: middle;">
                    <p class="brand-title">{{ $settings['tps_name'] ?? 'TPS 3R JEMBARMANAH' }}</p>
                    <p class="brand-sub">{{ $settings['tps_tagline'] ?? 'Bersih Desa, Sehat Lingkungan' }}</p>
                    <p class="brand-addr">{{ $settings['tps_address'] ?? 'Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung' }}</p>
                </td>
            </tr>
        </table>
    </div>

    <div class="report-title">
        <h2>Laporan Bulanan Pengangkutan Limbah — {{ $report['period_label'] }}</h2>
        <p>Perhitungan otomatis langsung dari database MySQL berdasarkan tanggal pengangkutan</p>
    </div>

    <table class="summary-table">
        <tr>
            <td class="summary-card">
                <div class="summary-label">Total Penarikan</div>
                <div class="summary-value">{{ $report['total_penarikan'] }} Kali</div>
            </td>
            <td class="summary-card">
                <div class="summary-label">Total Cator</div>
                <div class="summary-value">{{ $report['total_cator'] }}x</div>
            </td>
            <td class="summary-card green">
                <div class="summary-label">Total Keseluruhan Biaya</div>
                <div class="summary-value">Rp{{ number_format($report['total_biaya'], 0, ',', '.') }}</div>
            </td>
        </tr>
    </table>

    <h3>Ringkasan Penarikan Per Minggu</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th>Minggu</th>
                <th>Rentang Tanggal</th>
                <th class="text-center">Jumlah Penarikan</th>
                <th class="text-center">Total Cator</th>
                <th class="text-right">Total Biaya</th>
            </tr>
        </thead>
        <tbody>
            @foreach($report['weekly_breakdown'] as $week)
                <tr>
                    <td>{{ $week['label'] }}</td>
                    <td>{{ $week['range'] }}</td>
                    <td class="text-center">{{ $week['total_penarikan'] }} Kali</td>
                    <td class="text-center">{{ $week['total_cator'] }}x</td>
                    <td class="text-right">Rp{{ number_format($week['total_biaya'], 0, ',', '.') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <h3>Rincian Setiap Tanggal Penarikan</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th class="text-center" style="width: 32px;">No</th>
                <th style="width: 85px;">Tanggal</th>
                <th style="width: 115px;">No. Invoice</th>
                <th>Nama Limbah</th>
                <th class="text-center" style="width: 70px;">Jumlah</th>
                <th class="text-right" style="width: 90px;">Harga Satuan</th>
                <th class="text-right" style="width: 95px;">Total</th>
            </tr>
        </thead>
        <tbody>
            @forelse($report['transactions'] as $index => $trx)
                @php
                    $d = \Carbon\Carbon::parse($trx->transport_date);
                    $tgl = str_pad((string)$d->day, 2, '0', STR_PAD_LEFT) . ' ' . ($monthsShort[$d->month] ?? '') . ' ' . $d->year;
                @endphp
                <tr>
                    <td class="text-center">{{ $index + 1 }}</td>
                    <td>{{ $tgl }}</td>
                    <td>{{ $trx->invoice_number }}</td>
                    <td>{{ $trx->waste_name }}</td>
                    <td class="text-center">{{ $trx->cator_count }} x Cator</td>
                    <td class="text-right">Rp{{ number_format($trx->unit_price, 0, ',', '.') }}</td>
                    <td class="text-right"><strong>Rp{{ number_format($trx->total_cost, 0, ',', '.') }}</strong></td>
                </tr>
            @empty
                <tr>
                    <td colspan="7" class="text-center" style="padding: 14px; color: #64748b;">
                        Belum ada transaksi pengangkutan pada periode {{ $report['period_label'] }}.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="grand-total">
        Total Keseluruhan Bulan {{ $report['period_label'] }}:
        Rp{{ number_format($report['total_biaya'], 0, ',', '.') }}
        ({{ $report['total_penarikan'] }} Kali Transaksi / {{ $report['total_cator'] }}x Cator)
    </div>

    <div class="footer">
        Dicetak otomatis oleh Sistem {{ $settings['tps_name'] ?? 'TPS 3R JEMBARMANAH' }}
    </div>
</body>
</html>

