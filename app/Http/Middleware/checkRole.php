<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class checkRole
{
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        if (!Auth::check()) {
            return redirect()->route('login');
        }

        $user = Auth::user();
        $rawRole = data_get($user, 'role')
            ?? data_get($user, 'id_role')
            ?? data_get($user, 'id_akses')
            ?? session('akses');

        $candidates = [];

        if ($rawRole !== null && $rawRole !== '') {
            $candidates[] = strtolower(trim((string) $rawRole));
            if (is_numeric($rawRole)) {
                $num = (int) $rawRole;
                $candidates[] = (string) $num;
                if ($num === 1) {
                    $candidates[] = 'admin';
                } elseif ($num === 2) {
                    $candidates[] = 'kasir';
                    $candidates[] = 'operator';
                }
            }
        }

        $relName = strtolower(trim((string) (
            data_get($user, 'akses.nama_akses')
            ?? data_get($user, 'hakAkses.nama_akses')
            ?? ''
        )));
        if ($relName !== '') {
            $candidates[] = $relName;
            if (str_contains($relName, 'admin')) {
                $candidates[] = '1';
            }
            if (str_contains($relName, 'kasir') || str_contains($relName, 'operator')) {
                $candidates[] = '2';
            }
        }

        $allowed = array_map(fn($r) => strtolower(trim((string) $r)), $roles);

        if (array_intersect($candidates, $allowed) !== []) {
            return $next($request);
        }

        abort(403, 'Akses Ditolak');
    }
}
