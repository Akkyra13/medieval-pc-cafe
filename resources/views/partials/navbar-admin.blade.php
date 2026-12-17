<header class="topbar">
    <div class="brand">NEXUSNET BILLING</div>
    <nav class="nav-group">
        <a href="{{ route('admin.pc') }}" class="nav-link-btn {{ request()->routeIs('admin.pc') ? 'active' : '' }}">Manajemen PC</a>
        <a href="{{ route('admin.akun') }}" class="nav-link-btn {{ request()->routeIs('admin.akun') ? 'active' : '' }}">Manajemen Akun</a>
        <a href="{{ route('admin.billing') }}" class="nav-link-btn {{ request()->routeIs('admin.billing') ? 'active' : '' }}">Manajemen Billing</a>
    </nav>
    <div class="user-meta">
        @php
        $authUser = auth()->user();
        $displayUser = $authUser?->username ?? $authUser?->name ?? session('warnet_user') ?? 'Admin';
        @endphp
        <span
            id="session-info"
            data-auth-username="{{ $displayUser }}"
            data-auth-role="admin">Admin ({{ $displayUser }})</span>
        <button type="button" id="logout-btn" class="btn btn-secondary btn-sm">Keluar</button>
        <form id="logout-form" action="{{ route('logout') }}" method="POST">
            @csrf
        </form>
    </div>
</header>