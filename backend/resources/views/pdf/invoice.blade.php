<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Invoice {{ $transaction->invoice_number }}</title>
    <style>
        * { box-sizing: border-box; font-family: DejaVu Sans, Arial, sans-serif; }
        body { margin: 0; padding: 28px; color: #1e293b; font-size: 12px; }
        .header { width: 100%; border-bottom: 2px solid #0d3b7a; padding-bottom: 12px; margin-bottom: 16px; }
        .header-table { width: 100%; border-collapse: collapse; }
        .brand-title { font-size: 20px; font-weight: bold; color: #0d3b7a; margin: 0; }
        .brand-sub { font-size: 11px; color: #15803d; font-style: italic; margin: 2px 0; }
        .brand-addr { font-size: 10px; color: #475569; margin: 0; }
        .banner {
            background-color: #0d3b7a;
            color: #ffffff;
            text-align: center;
            padding: 10px 14px;
            border-radius: 6px;
            margin-bottom: 18px;
        }
        .banner-title { font-size: 16px; font-weight: bold; letter-spacing: 1px; margin: 0; }
        .banner-sub { font-size: 10px; margin: 3px 0 0; opacity: 0.9; }
        .meta-table { width: 100%; margin-bottom: 18px; border-collapse: collapse; }
        .meta-table td { padding: 3px 0; font-size: 11.5px; }
        .meta-label { width: 110px; color: #475569; font-weight: bold; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        .items-table th {
            background-color: #0d3b7a;
            color: #ffffff;
            padding: 8px 10px;
            text-align: left;
            font-size: 11px;
            border: 1px solid #0d3b7a;
        }
        .items-table td {
            padding: 9px 10px;
            border: 1px solid #cbd5e1;
            font-size: 11.5px;
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .total-box {
            float: right;
            background-color: #dbeafe;
            border: 1px solid #93c5fd;
            border-radius: 6px;
            padding: 8px 16px;
            font-size: 13px;
            font-weight: bold;
            color: #0d3b7a;
            margin-top: 6px;
        }
        .clear { clear: both; }
        .footer {
            margin-top: 48px;
            text-align: center;
            font-size: 11px;
            color: #334155;
            border-top: 1px solid #e2e8f0;
            padding-top: 16px;
        }
        .footer-org { font-weight: bold; color: #0d3b7a; margin-top: 4px; }
    </style>
</head>
<body>
    @php
        $months = [
            1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
            5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
            9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember',
        ];
        $date = \Carbon\Carbon::parse($transaction->transport_date);
        $formattedDate = $date->day . ' ' . ($months[$date->month] ?? '') . ' ' . $date->year;
    @endphp

    <div class="header">
        <table class="header-table">
            <tr>
                @if(file_exists(public_path('logo-tps3r.png')))
                <td style="width: 66px; vertical-align: middle;">
                    <img src="{{ public_path('logo-tps3r.png') }}" alt="Logo TPS 3R" style="width: 56px; height: 56px; border-radius: 10px;" />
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

    <div class="banner">
        <p class="banner-title">INVOICE</p>
        <p class="banner-sub">Surat Jalan Pengangkutan {{ $transaction->waste_name }}</p>
    </div>

    <table class="meta-table">
        <tr>
            <td class="meta-label">No. Invoice</td>
            <td>: {{ $transaction->invoice_number }}</td>
        </tr>
        <tr>
            <td class="meta-label">Tanggal</td>
            <td>: {{ $formattedDate }}</td>
        </tr>
        <tr>
            <td class="meta-label">Petugas</td>
            <td>: {{ $transaction->officer_name }}</td>
        </tr>
    </table>

    <table class="items-table">
        <thead>
            <tr>
                <th class="text-center" style="width: 38px;">No</th>
                <th>Nama Limbah</th>
                <th class="text-center" style="width: 90px;">Jumlah</th>
                <th class="text-right" style="width: 110px;">Harga Satuan</th>
                <th class="text-right" style="width: 115px;">Total</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td class="text-center">1</td>
                <td>{{ $transaction->waste_name }}</td>
                <td class="text-center">{{ $transaction->cator_count }} x Cator</td>
                <td class="text-right">Rp{{ number_format($transaction->unit_price, 0, ',', '.') }}</td>
                <td class="text-right"><strong>Rp{{ number_format($transaction->total_cost, 0, ',', '.') }}</strong></td>
            </tr>
        </tbody>
    </table>

    <div class="total-box">
        Total Pembayaran : Rp{{ number_format($transaction->total_cost, 0, ',', '.') }}
    </div>
    <div class="clear"></div>

    @if(!empty($transaction->notes))
        <p style="margin-top: 18px; font-size: 11px; color: #475569;">
            <strong>Catatan:</strong> {{ $transaction->notes }}
        </p>
    @endif

    <div class="footer">
        <div>Terima kasih atas kerja samanya.</div>
        <div class="footer-org">{{ $settings['tps_name'] ?? 'TPS 3R JEMBARMANAH' }}</div>
    </div>
</body>
</html>

