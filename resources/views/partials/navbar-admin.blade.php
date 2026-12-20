@php
$isKasirNav = (bool) ($isKasir ?? ($hideBillingNav ?? false));
$hideDashboardNav = (bool) ($hideDashboardNav ?? $isKasirNav);
$authUsername = auth()->user()->username ?? ($isKasirNav ? 'Kasir' : 'Admin');
$authRoleAttr = $isKasirNav ? 'kasir' : 'admin';
$sessionLabel = $isKasirNav ? "Kasir ({$authUsername})" : "Admin ({$authUsername})";
@endphp

<nav class="navbar navbar-admin">
    <div class="nav-brand">
        <a href="{{ $hideDashboardNav ? route('admin.pc') : route('admin.dashboard') }}">
            {{ $isKasirNav ? 'Kasir Panel' : 'Admin Panel' }}
        </a>
    </div>

    <div class="nav-links nav-group">
        @unless ($hideDashboardNav)
        <a href="{{ route('admin.dashboard') }}"
            class="nav-link {{ request()->routeIs('admin.dashboard') ? 'active btn-primary' : 'btn-secondary' }}">
            Dashboard
        </a>
        @endunless
        <a href="{{ route('admin.pc') }}"
            class="nav-link {{ request()->routeIs('admin.pc*') ? 'active btn-primary' : 'btn-secondary' }}">
            Manajemen PC
        </a>
        <a href="{{ route('admin.akun') }}"
            class="nav-link {{ request()->routeIs('admin.akun*') ? 'active btn-primary' : 'btn-secondary' }}">
            Manajemen Akun
        </a>
        @unless ($isKasirNav)
        <a href="{{ route('admin.billing') }}"
            class="nav-link {{ request()->routeIs('admin.billing*') ? 'active btn-primary' : 'btn-secondary' }}">
            Manajemen Billing
        </a>
        @endunless
    </div>

    <div class="nav-right" style="display: flex; align-items: center; gap: 10px;">
        <span id="session-info"
            data-auth-username="{{ auth()->user()->username ?? '' }}"
            data-auth-role="{{ $authRoleAttr }}">
            {{ $sessionLabel }}
        </span>

        <form id="logout-form" action="{{ route('logout') }}" method="POST" style="display: inline; margin: 0;">
            @csrf
            <button id="logout-btn" type="submit" class="btn btn-danger btn-sm">
                Logout
            </button>
        </form>
    </div>
</nav>