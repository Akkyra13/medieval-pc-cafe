<nav class="navbar navbar-admin">
    <div class="nav-brand">
        <a href="{{ route('admin.dashboard') }}">Admin Panel</a>
    </div>

    <div class="nav-links nav-group">
        <a href="{{ route('admin.dashboard') }}"
            class="nav-link {{ request()->routeIs('admin.dashboard') ? 'active btn-primary' : 'btn-secondary' }}">
            Dashboard
        </a>
        <a href="{{ route('admin.pc') }}"
            class="nav-link {{ request()->routeIs('admin.pc*') ? 'active btn-primary' : 'btn-secondary' }}">
            Manajemen PC
        </a>
        <a href="{{ route('admin.akun') }}"
            class="nav-link {{ request()->routeIs('admin.akun*') ? 'active btn-primary' : 'btn-secondary' }}">
            Manajemen Akun
        </a>
        <a href="{{ route('admin.billing') }}"
            class="nav-link {{ request()->routeIs('admin.billing*') ? 'active btn-primary' : 'btn-secondary' }}">
            Manajemen Billing
        </a>
    </div>

    <div class="nav-right">
        <span id="session-info"
            data-auth-username="{{ auth()->user()->username ?? '' }}"
            data-auth-role="admin">
            Admin ({{ auth()->user()->username ?? 'Admin' }})
        </span>
    </div>
</nav>