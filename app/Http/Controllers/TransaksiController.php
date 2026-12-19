<?php

namespace App\Http\Controllers;

use Illuminate\Validation\Rule;
use App\Models\PaketBilling;
use App\Models\SaldoWaktu;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\DetailTransaksi;
use App\Models\Transaksi;
use Illuminate\Support\Facades\Auth;

class TransaksiController extends Controller
{
    protected const METHOD = [
        'QRIS Dinamis',
        'Virtual Account',
        'Tunai Kasir',
    ];

    protected function validated(Request $req): array
    {
        $d = [
            'id_paket' => 'required|exists:paket_billing,id_paket',
            'qty' => 'required|integer|min:1|max:10',
            'payment_method' => ['required', Rule::in(self::METHOD)],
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
        $comb = ['id_akun' => Auth::id(), 'id_zona' => $paket->id_zona];
        $duration = ($paket->durasi_jam * 60) * $data['qty'];
        $price = $paket->harga_paket * $data['qty'];

        DB::transaction(function () use ($data, $duration, $price, $comb) {
            $id = DB::table('transaksi')->insertGetId([
                'id_akun_pelanggan' => Auth::id(),
                'id_akun_kasir' => null,
                'waktu_transaksi' => now(),
                'total_bayar' => $price,
                'metode_pembayaran' => $data['payment_method'],
                'status_pembayaran' => 'pending',
            ], 'id_transaksi');

            DetailTransaksi::create([
                'id_transaksi' => $id,
                'id_paket' => $data['id_paket'],
                'qty' => $data['qty'],
                'durasi_beli_menit' => $duration,
                'subtotal_harga' => $price,
            ]);

            SaldoWaktu::firstOrCreate($comb, ['sisa_waktu_menit' => 0]);
            SaldoWaktu::where($comb)->increment('sisa_waktu_menit', $duration);

        });
        return redirect()->route('user.profile')->with('success', 'Billing di tambahkan');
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
