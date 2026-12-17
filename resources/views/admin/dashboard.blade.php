@extends('layouts.app')

@section('content')
@php
$txCollection = collect($transaksi ?? []);
$akunCollection = collect($akun ?? []);
$paketCollection = collect($paket ?? []);

$totalTransaksi = $txCollection->count();
$totalPendapatan = $txCollection->sum(function ($item) {
$val = data_get($item, 'total_bayar')
?? data_get($item, 'nominal')
?? data_get($item, 'total_harga')
?? data_get($item, 'total')
?? data_get($item, 'amount')
?? data_get($item, 'harga')
?? 0;
return is_numeric($val) ? (float) $val : 0;
});

$totalAkun = $akunCollection->count();
$totalPaket = $paketCollection->count();
$paketAktif = $paketCollection->filter(function ($item) {
$status = data_get($item, 'status_aktif') ?? data_get($item, 'is_active') ?? data_get($item, 'active') ?? 1;
if (is_string($status)) {
return !in_array(strtolower(trim($status)), ['0', 'false', 'nonaktif', 'inactive', 'tidak aktif'], true);
}
return (bool) $status;
})->count();

$recentTx = $txCollection->take(5);
$recentPaket = $paketCollection->take(5);
@endphp

<div id="admin-dashboard-root" class="page-container">
    <div class="row-between" style="margin-bottom: 20px;">
        <div>
            <h1 style="margin: 0;">Dashboard Admin</h1>
            <p class="muted" style="margin-top: 4px;">Ringkasan data transaksi, akun member, dan paket billing.</p>
        </div>
        <div class="nav-group" style="display: flex; gap: 8px; flex-wrap: wrap;">
            <a href="{{ route('admin.pc') }}" class="btn btn-secondary btn-sm">Manajemen PC</a>
            <a href="{{ route('admin.akun') }}" class="btn btn-secondary btn-sm">Manajemen Akun</a>
            <a href="{{ route('admin.billing') }}" class="btn btn-primary btn-sm">Manajemen Billing</a>
        </div>
    </div>

    <div class="stats-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px;">
        <div class="card">
            <div class="muted">Total Transaksi</div>
            <div class="stat-val" style="font-size: 24px; font-weight: bold; margin-top: 8px;">{{ $totalTransaksi }}</div>
            <div class="muted mt-12">Pendapatan: Rp {{ number_format($totalPendapatan, 0, ',', '.') }}</div>
        </div>

        <div class="card">
            <div class="muted">Total Akun</div>
            <div class="stat-val" style="font-size: 24px; font-weight: bold; margin-top: 8px;">{{ $totalAkun }}</div>
            <div class="muted mt-12">Akun terdaftar di sistem</div>
        </div>

        <div class="card">
            <div class="muted">Total Paket Billing</div>
            <div class="stat-val" style="font-size: 24px; font-weight: bold; margin-top: 8px;">{{ $totalPaket }}</div>
            <div class="muted mt-12">{{ $paketAktif }} paket aktif</div>
        </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px;">
        <div class="card">
            <div class="row-between" style="margin-bottom: 12px;">
                <strong>Transaksi Terbaru</strong>
                <a href="{{ route('admin.billing') }}" class="muted" style="font-size: 13px;">Lihat semua</a>
            </div>
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Waktu</th>
                            <th>Nominal</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse ($recentTx as $tx)
                        @php
                        $txId = data_get($tx, 'id_transaksi') ?? data_get($tx, 'kode_transaksi') ?? data_get($tx, 'id') ?? '-';
                        $txTime = data_get($tx, 'waktu_transaksi') ?? data_get($tx, 'tgl_transaksi') ?? data_get($tx, 'created_at') ?? '-';
                        $txNominal = data_get($tx, 'total_bayar') ?? data_get($tx, 'nominal') ?? data_get($tx, 'total_harga') ?? data_get($tx, 'total') ?? data_get($tx, 'amount');
                        @endphp
                        <tr>
                            <td>{{ $txId }}</td>
                            <td>{{ \Illuminate\Support\Str::limit((string) $txTime, 19, '') }}</td>
                            <td>{{ is_numeric($txNominal) ? 'Rp ' . number_format((float) $txNominal, 0, ',', '.') : '-' }}</td>
                        </tr>
                        @empty
                        <tr>
                            <td colspan="3" class="muted">data tidak ditemukan</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>

        <div class="card">
            <div class="row-between" style="margin-bottom: 12px;">
                <strong>Paket Billing</strong>
                <a href="{{ route('admin.billing') }}" class="muted" style="font-size: 13px;">Kelola paket</a>
            </div>
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Nama Paket</th>
                            <th>Durasi</th>
                            <th>Harga</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse ($recentPaket as $pkg)
                        @php
                        $pkgName = data_get($pkg, 'nama_paket') ?? data_get($pkg, 'nama_bill') ?? data_get($pkg, 'name') ?? '-';
                        $pkgHours = data_get($pkg, 'durasi_jam') ?? data_get($pkg, 'hours');
                        $pkgPrice = data_get($pkg, 'harga_paket') ?? data_get($pkg, 'harga') ?? data_get($pkg, 'price');
                        @endphp
                        <tr>
                            <td>{{ $pkgName }}</td>
                            <td>{{ is_numeric($pkgHours) ? $pkgHours . ' Jam' : '-' }}</td>
                            <td>{{ is_numeric($pkgPrice) ? 'Rp ' . number_format((float) $pkgPrice, 0, ',', '.') : '-' }}</td>
                        </tr>
                        @empty
                        <tr>
                            <td colspan="3" class="muted">data tidak ditemukan</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
@endsection