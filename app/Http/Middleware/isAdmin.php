<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class isAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        if (!Auth::check()) {
            return redirect()->route('login');
        }

        $user = Auth::user();
        $rawRole = data_get($user, 'role')
            ?? data_get($user, 'id_role')
            ?? data_get($user, 'id_akses')
            ?? session('akses', 0);

        $isAdmin = (is_numeric($rawRole) && (int) $rawRole === 1)
            || strtolower(trim((string) $rawRole)) === 'admin';

        if ($isAdmin) {
            return $next($request);
        }

        abort(403, 'Akses Ditolak');
    }
}
