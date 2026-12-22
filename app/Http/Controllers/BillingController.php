<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\PaketBilling;
use App\Models\Zona;
use App\Models\Transaksi;

class BillingController extends Controller
{
    public function index()
    {
        $zones = Zona::all();
        $bills = PaketBilling::with('zona')->get();
        $transactions = Transaksi::with('pelanggan')->latest()->get();

        $eceran = $bills->filter(function ($item) {
            $nama = strtolower((string) ($item->nama_paket ?? ''));
            $durasi = (int) ($item->durasi_jam ?? 0);

            return str_contains($nama, 'reguler')
                || str_contains($nama, 'eceran')
                || $durasi === 1;
        })->values();

        $roleId = (int) (Auth::user()->id_akses ?? Auth::user()->id_role ?? Auth::user()->role ?? 0);

        if (in_array($roleId, [1, 2], true)) {
            return view('admin.manajemen-billing', compact('zones', 'bills', 'transactions', 'eceran'));
        }

        return view('user.beli-billing', compact('zones', 'bills', 'eceran'));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_zona' => ['required', 'integer', 'exists:zonas,id_zona'],
            'nama_paket' => ['required', 'string', 'max:100'],
            'durasi_jam' => ['required', 'integer', 'min:1'],
            'harga_paket' => ['required', 'numeric', 'min:0'],
            'status_aktif' => ['nullable', 'in:0,1'],
        ]);

        PaketBilling::create([
            'id_zona' => $validated['id_zona'],
            'nama_paket' => $validated['nama_paket'],
            'durasi_jam' => $validated['durasi_jam'],
            'harga_paket' => $validated['harga_paket'],
            'status_aktif' => isset($validated['status_aktif']) ? (int) $validated['status_aktif'] : 1,
        ]);

        return redirect()
            ->route('admin.billing')
            ->with('success', 'Paket billing berhasil ditambahkan.');
    }

    public function destroy(int|string $id)
    {
        $bill = PaketBilling::findOrFail($id);
        $bill->delete();

        return redirect()
            ->route('admin.billing')
            ->with('success', 'Paket billing berhasil dihapus.');
    }
}
