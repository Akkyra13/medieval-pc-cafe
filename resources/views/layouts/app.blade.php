<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Sistem Billing Warnet')</title>
    @vite(['resources/css/warnet.css', 'resources/js/warnet.js'])
</head>

<body>
    @if (!auth()->check() || request()->routeIs('login') || request()->is('login'))
    @includeIf('partials.navbar-login')
    @elseif ((int) (auth()->user()->id_akses ?? 0) === 1)
    @includeIf('partials.navbar-admin')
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