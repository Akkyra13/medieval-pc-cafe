<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Sistem Billing Warnet')</title>
    @vite(['resources/css/warnet.css', 'resources/js/warnet.js'])
</head>

<body>
    @php
    $user = auth()->user();
    $rawRole = data_get($user, 'role')
    ?? data_get($user, 'id_role')
    ?? data_get($user, 'id_akses');

    $roleId = is_numeric($rawRole) ? (int) $rawRole : 0;
    $roleText = strtolower((string) (
    (!is_numeric($rawRole) ? $rawRole : '')
    ?: (data_get($user, 'akses.nama_akses') ?? data_get($user, 'hakAkses.nama_akses') ?? '')
    ));

    $isAdmin = $roleId === 1 || str_contains($roleText, 'admin');
    $isKasir = !$isAdmin && ($roleId === 2 || str_contains($roleText, 'kasir') || str_contains($roleText, 'operator'));
    @endphp

    @if (!$user || request()->routeIs('login') || request()->is('login'))
    @includeIf('partials.navbar-login')
    @elseif ($isAdmin || $isKasir)
    @includeIf('partials.navbar-admin', [
    'hideBillingNav' => $isKasir,
    'hideDashboardNav' => $isKasir,
    'isKasir' => $isKasir,
    'isAdmin' => $isAdmin,
    ])
    @else
    @includeIf('partials.navbar-user')
    @endif

    <div class="container" style="margin-top:16px;">
        @include('partials.flash-messages')
    </div>

    @yield('content')

    @includeIf('partials.modal')
</body>

</html>