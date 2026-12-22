<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function userAuth(Request $req)
    {
        $creds = $req->validate([
            'username' => ['required', 'string'],
            'password' => ['required'],
        ]);

        if (Auth::attempt($creds)) {
            $req->session()->regenerate();

            $user = $req->user();
            $rawRole = data_get($user, 'role')
                ?? data_get($user, 'id_role')
                ?? data_get($user, 'id_akses');

            $roleId = is_numeric($rawRole) ? (int) $rawRole : 0;
            $roleText = strtolower((string) (
                !is_numeric($rawRole) && $rawRole !== null && $rawRole !== ''
                ? $rawRole
                : (data_get($user, 'akses.nama_akses') ?? '')
            ));

            $isStaff = in_array($roleId, [1, 2], true)
                || in_array($roleText, ['admin', 'kasir', 'operator'], true);

            $route = $isStaff ? 'admin.dashboard' : 'user.denah';

            return redirect()->intended(route($route));
        }

        return back()->withErrors(['username' => 'Invalid Credentials']);
    }
}
