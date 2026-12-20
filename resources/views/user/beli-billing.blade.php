@extends('layouts.app')

@section('title', 'Beli Billing - Sistem Billing Warnet')

@section('content')
@php
$billsList = $paket ?? ($bills ?? ($packages ?? collect()));
$zonesList = $zones ?? collect();
@endphp
<main
    id="billing-page-root"
    class="container"
    data-bills='@json($billsList)'
    data-zones='@json($zonesList)'>
    <div class="section-header">
        <div>
            <div class="section-title">Beli Billing & Top-up Kuota</div>
            <div class="section-sub">Pilih paket durasi billing atau eceran per jam, atur jumlah pembelian, lalu selesaikan pembayaran</div>
        </div>
    </div>

    <div class="card">
        <div class="row-between" style="margin-bottom:12px; gap:12px; flex-wrap:wrap;">
            <h3 style="margin:0;">1. Pilih Mode Pembelian</h3>
            <div style="display:flex; gap:8px;">
                <button id="mode-paket-btn" class="btn btn-primary btn-sm" type="button" onclick="setBillingMode('paket')">
                    Paket Billing
                </button>
                <button id="mode-eceran-btn" class="btn btn-secondary btn-sm" type="button" onclick="setBillingMode('eceran')">
                    Eceran (Per Jam)
                </button>
            </div>
        </div>

        <div id="billing-paket-section">
            <div id="billing-packages" class="grid-4"></div>
        </div>

        <div id="billing-eceran-section" style="display:none;">
            <div class="grid-3" id="billing-eceran-zones">
                @foreach($zonesList as $zone)
                @php
                $zoneId = data_get($zone, 'id') ?? data_get($zone, 'id_zona') ?? '';
                $zoneName = data_get($zone, 'nama_zona') ?? data_get($zone, 'name') ?? 'Zona';
                $rate = (int) (data_get($zone, 'tarif_per_jam') ?? data_get($zone, 'harga_per_jam') ?? data_get($zone, 'price_per_hour') ?? 0);
                $spec = data_get($zone, 'spesifikasi') ?? data_get($zone, 'spec') ?? '';
                @endphp
                <button
                    type="button"
                    class="card eceran-zone-card"
                    style="text-align:left; cursor:pointer;"
                    data-zone-id="{{ $zoneId }}"
                    data-zone-name="{{ $zoneName }}"
                    data-rate="{{ $rate }}"
                    onclick="selectEceranZone(this)">
                    <strong>{{ $zoneName }}</strong>
                    <div class="mt-12" style="font-size:1.1rem; color:#38bdf8;">
                        Rp {{ number_format($rate, 0, ',', '.') }} / jam
                    </div>
                    @if($spec)
                    <div class="muted mt-12" style="font-size:0.85rem;">{{ $spec }}</div>
                    @endif
                </button>
                @endforeach
            </div>

            <div class="form-group mt-16" style="max-width:300px;">
                <label for="eceran-hours-input">Durasi Eceran (Jam)</label>
                <input
                    id="eceran-hours-input"
                    type="number"
                    min="1"
                    max="24"
                    value="1"
                    class="form-control"
                    oninput="recalcBillingSummary()">
            </div>
        </div>
    </div>

    <div class="card mt-16">
        <h3 style="margin-bottom:12px;">2. Ringkasan & Pembayaran</h3>
        <form id="billing-checkout-form" action="{{ route('user.billing.store') }}" method="POST" data-flash="Memproses pembayaran billing...">
            @csrf
            <input type="hidden" id="billing-mode" name="mode" value="paket">
            <input type="hidden" id="billing-zone-id" name="id_zona" value="">
            <input type="hidden" id="billing-package-id" name="id_paket" value="">
            <input type="hidden" id="billing-hours-hidden" name="durasi_jam" value="0">
            <input type="hidden" id="billing-qty-hidden" name="qty" value="1">
            <input type="hidden" id="billing-quantity-hidden" name="quantity" value="1">
            <input type="hidden" id="billing-total-price" name="total_harga" value="0">

            <div class="muted">Item Dipilih: <strong id="summary-package">-</strong></div>
            <div class="muted mt-12">Zona Workstation: <strong id="summary-zone">-</strong></div>
            <div class="muted mt-12">Harga Satuan: <strong id="summary-unit-price">Rp 0</strong></div>

            <div class="form-group mt-16" style="max-width:300px;">
                <label for="billing-qty-input">Jumlah Pembelian</label>
                <div style="display:flex; align-items:center; gap:8px;">
                    <button id="qty-minus" class="btn btn-secondary btn-sm" type="button">-</button>
                    <input
                        id="billing-qty-input"
                        type="number"
                        min="1"
                        value="1"
                        class="form-control"
                        style="width:80px; text-align:center;"
                        aria-label="Jumlah paket">
                    <button id="qty-plus" class="btn btn-secondary btn-sm" type="button">+</button>
                </div>
            </div>

            <div class="muted mt-16" style="font-size:1.1rem;">
                Total Pembayaran: <strong id="summary-total" style="color:#34d399;">Rp 0</strong>
            </div>

            <div class="form-group mt-16" style="max-width:300px;">
                <label for="payment-method">Metode Pembayaran</label>
                <select id="payment-method" name="payment_method" class="form-control">
                    <option value="QRIS Dinamis">QRIS Dinamis</option>
                    <option value="Virtual Account">Virtual Account</option>
                    <option value="Tunai Kasir">Tunai Kasir</option>
                </select>
            </div>

            <button id="pay-billing-btn" class="btn btn-primary" type="submit">Bayar Billing</button>
        </form>
    </div>
</main>
@endsection