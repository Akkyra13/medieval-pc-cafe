<?php

namespace App\Http\Controllers;

use App\Models\PaketBilling;
use App\Models\SaldoWaktu;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\DetailTransaksi;
use App\Models\Transaksi;
use Illuminate\Support\Facades\Auth;

class TransaksiController extends Controller
{
    protected function validated(Request $req): array
    {
        $d = [

        ];

        return $req->validate($d);
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $this->validated($request);

        $paket = PaketBilling::findOrFail($data['id_paket']);
        $comb = ['id_akun' => Auth::id(), 'id_zona' => $bill->id_zona];
        $duration = $paket->durasi_jam * 60;

        DB::transaction(function () use ($data, $paket, $duration) {
            $trx = Transaksi::create([
                'id_akun_pelanggan' => Auth::id(),
                'id_akun_kasir' => null,
                'waktu_transaksi' => now(),
                'total_bayar' => $paket->harga_paket,
                'metode_pembayaran' => $data['metode_pembayaran'],
            ]);

            $trx->detailtransaksi()->create([
                'id_transaksi' =>
                'id_paket',
                'qty',
                'durasi_beli_menit',
                'subtotal_harga',
            ]);

            SaldoWaktu::firstOrCreate($comb, ['sisa_waktu_menit' => 0]);
            SaldoWaktu::where($key)->increment('sisa_waktu_menit', $duration);

        });
        return redirect()->route('user.billing')->with('success', 'Billing di tambahkan');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
