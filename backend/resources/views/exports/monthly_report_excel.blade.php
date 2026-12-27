<?php echo "\xEF\xBB\xBF"; ?>
<html xmlns:x="urn:schemas-microsoft-com:office:excel">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
    <style>
        table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 11pt; }
        th, td { border: 1px solid #cbd5e1; padding: 6px 10px; }
        th { background-color: #0d3b7a; color: #ffffff; font-weight: bold; }
        .title { font-size: 14pt; font-weight: bold; color: #0d3b7a; border: none; }
        .subtitle { font-size: 11pt; color: #15803d; border: none; }
        .total-row { background-color: #dcfce7; font-weight: bold; }
    </style>
</head>
<body>
    <table>
        <tr><td colspan="7" class="title">{{ $settings['tps_name'] ?? 'TPS 3R JEMBARMANAH' }}</td></tr>
        <tr><td colspan="7" class="subtitle">Laporan Bulanan — {{ $report['period_label'] }} (Dicetak: {{ $generatedAt }})</td></tr>
        <tr><td colspan="7" style="border:none;"></td></tr>
        <tr>
            <th>Total Penarikan</th>
            <td>{{ $report['total_penarikan'] }} kali</td>
            <th>Total Cator</th>
            <td>{{ $report['total_cator'] }}x</td>
            <th>Total Keseluruhan Biaya</th>
            <td colspan="2">Rp{{ number_format($report['total_biaya'], 0, ',', '.') }}</td>
        </tr>
        <tr><td colspan="7" style="border:none;"></td></tr>
        <tr><th colspan="7">Ringkasan Per Minggu</th></tr>
        <tr>
            <th>Minggu</th>
            <th>Rentang Tanggal</th>
            <th>Jumlah Penarikan</th>
            <th>Total Cator</th>
            <th colspan="3">Total Biaya</th>
        </tr>
        @foreach($report['weekly_breakdown'] as $week)
        <tr>
            <td>{{ $week['label'] }}</td>
            <td>{{ $week['range'] }}</td>
            <td>{{ $week['total_penarikan'] }} kali</td>
            <td>{{ $week['total_cator'] }}x</td>
            <td colspan="3">Rp{{ number_format($week['total_biaya'], 0, ',', '.') }}</td>
        </tr>
        @endforeach
        <tr><td colspan="7" style="border:none;"></td></tr>
        <tr><th colspan="7">Rincian Transaksi Pengangkutan</th></tr>
        <tr>
            <th>No</th>
            <th>Tanggal Pengangkutan</th>
            <th>No. Invoice</th>
            <th>Nama Limbah</th>
            <th>Jumlah Cator</th>
            <th>Harga Satuan</th>
            <th>Total Biaya</th>
        </tr>
        @foreach($report['transactions'] as $index => $trx)
        <tr>
            <td>{{ $index + 1 }}</td>
            <td>{{ \Carbon\Carbon::parse($trx->transport_date)->format('d/m/Y') }}</td>
            <td>{{ $trx->invoice_number }}</td>
            <td>{{ $trx->waste_name }}</td>
            <td>{{ $trx->cator_count }}x Cator</td>
            <td>{{ $trx->unit_price }}</td>
            <td>{{ $trx->total_cost }}</td>
        </tr>
        @endforeach
        <tr class="total-row">
            <td colspan="4">TOTAL BULAN {{ strtoupper($report['period_label']) }}</td>
            <td>{{ $report['total_cator'] }}x Cator</td>
            <td>{{ $report['total_penarikan'] }} Penarikan</td>
            <td>{{ $report['total_biaya'] }}</td>
        </tr>
    </table>
</body>
</html>

