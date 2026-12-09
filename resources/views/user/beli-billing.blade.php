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
            <div class="section-sub">Pilih paket durasi billing, atur jumlah pembelian, dan selesaikan pembayaran</div>
        </div>
    </div>

    <div class="card">
        <h3 style="margin-bottom:12px;">1. Pilih Paket Billing</h3>
        <div id="billing-packages" class="grid-4"></div>
    </div>

    <div class="card mt-16">
        <h3 style="margin-bottom:12px;">2. Ringkasan & Pembayaran</h3>
        <form id="billing-checkout-form" action="{{ route('user.billing.store') }}" method="POST" data-flash="Memproses pembayaran billing...">
            @csrf
            <input type="hidden" id="billing-zone-id" name="id_zona" value="">
            <input type="hidden" id="billing-package-id" name="id_paket" value="">
            <input type="hidden" id="billing-qty-hidden" name="qty" value="1">
            <input type="hidden" id="billing-quantity-hidden" name="quantity" value="1">
            <input type="hidden" id="billing-total-price" name="total_harga" value="0">

            <div class="muted">Paket Dipilih: <strong id="summary-package">-</strong></div>
            <div class="muted mt-12">Zona Workstation: <strong id="summary-zone">-</strong></div>
            <div class="muted mt-12">Harga Satuan: <strong id="summary-unit-price">Rp 0</strong></div>

            <div class="form-group mt-16" style="max-width:300px;">
                <label for="billing-qty-input">Jumlah Paket</label>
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