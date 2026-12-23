@extends('layouts.app')

@section('title', 'Manajemen Billing & Tarif - Sistem Billing Warnet')

@section('content')
@php
$billsList = $paket ?? ($bills ?? ($packages ?? collect()));
$eceranList = $eceran ?? $billsList;
$zonesList = $zones ?? collect();
$transactionsList = $transactions ?? ($transaksi ?? ($riwayatTransaksi ?? collect()));
$accountsList = $user ?? ($users ?? ($accounts ?? ($akunPelanggan ?? collect())));
$storePackageUrl = \Illuminate\Support\Facades\Route::has('admin.billing.store')
? route('admin.billing.store')
: (\Illuminate\Support\Facades\Route::has('admin.paket.store') ? route('admin.paket.store') : '');
$destroyPackageUrlTemplate = \Illuminate\Support\Facades\Route::has('admin.billing.destroy')
? route('admin.billing.destroy', ['manajemen_billing' => '__ID__'])
: '';
@endphp
<main
    id="admin-billing-root"
    class="container"
    data-bills='@json($billsList)'
    data-eceran='@json($eceranList)'
    data-zones='@json($zonesList)'
    data-transactions='@json($transactionsList)'
    data-accounts='@json($accountsList)'
    @if($storePackageUrl)
    data-store-package-url="{{ $storePackageUrl }}"
    @endif
    @if($destroyPackageUrlTemplate)
    data-destroy-package-url-template="{{ $destroyPackageUrlTemplate }}"
    @endif>
    <div class="section-header">
        <div>
            <div class="section-title">Manajemen Zona, Tarif & Paket Billing</div>
            <div class="section-sub">Kelola tarif per jam tiap zona, paket durasi, eceran/reguler, dan pantau transaksi masuk</div>
        </div>
        <button class="btn btn-primary btn-sm" type="button" onclick="openAddPackageModal()">+ Tambah Paket</button>
    </div>

    <div id="admin-zone-cards" class="grid-3"></div>

    <div class="card mt-16">
        <div class="row-between" style="margin-bottom:12px;">
            <h3 style="margin:0;">Daftar Paket Billing</h3>
            <span class="muted">Format tabel</span>
        </div>
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Nama Paket</th>
                        <th>Zona</th>
                        <th>Durasi</th>
                        <th>Harga</th>
                        <th>Status</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody id="admin-package-body"></tbody>
            </table>
        </div>
    </div>

    <div class="card mt-16">
        <div class="row-between" style="margin-bottom:12px;">
            <h3 style="margin:0;">Daftar Eceran / Reguler</h3>
            <span class="muted">Skema sama dengan paket_billing</span>
        </div>
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Nama Paket</th>
                        <th>Zona</th>
                        <th>Durasi</th>
                        <th>Harga</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody id="admin-eceran-body"></tbody>
            </table>
        </div>
    </div>

    <div class="card mt-16">
        <h3 style="margin-bottom:12px;">Riwayat Transaksi Billing</h3>
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>ID Transaksi</th>
                        <th>Member</th>
                        <th>Waktu</th>
                        <th>Paket / Durasi</th>
                        <th>Metode</th>
                        <th>Nominal</th>
                    </tr>
                </thead>
                <tbody id="admin-tx-body"></tbody>
            </table>
        </div>
    </div>
</main>
@endsection