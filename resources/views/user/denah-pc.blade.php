@extends('layouts.app')

@section('title', 'Denah PC - Sistem Billing Warnet')

@section('content')
@php
$pcsList = $pcs ?? collect();
$zonesList = $zones ?? collect();
$statusList = $status ?? [];
@endphp
<main
    id="denah-page-root"
    class="container"
    data-pcs='@json($pcsList)'
    data-zones='@json($zonesList)'
    data-status='@json($statusList)'>
    <div class="section-header">
        <div>
            <div class="section-title">Denah Workstation / PC</div>
            <div class="section-sub">
                Total PC Terdaftar: <strong id="denah-total-pc">{{ count($pcsList) }} PC</strong>
            </div>
        </div>
        <div id="denah-summary" style="display:flex; gap:8px; flex-wrap:wrap;"></div>
    </div>

    <div id="denah-grid" class="grid-3"></div>
</main>
@endsection