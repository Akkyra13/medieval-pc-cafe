<?php

namespace App\Http\Controllers;

use App\Models\DetailTransaksi;
use App\Models\PaketBilling;
use App\Models\Transaksi;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TransaksiController extends Controller
{
    public function index()
    {
        $transactions = Transaksi::with(['pelanggan', 'kasir'])
            ->orderByDesc('waktu_transaksi')
            ->get();

        return view('admin.transaksi.index', compact('transactions'));
    }

    public function create()
    {
        //
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'mode'           => ['nullable', 'string', 'in:paket,eceran'],
            'id_zona'        => ['nullable', 'integer', 'exists:zona,id_zona'],
            'id_paket'       => ['nullable', 'integer', 'exists:paket_billing,id_paket'],
            'qty'            => ['nullable', 'integer', 'min:1', 'max:99'],
            'quantity'       => ['nullable', 'integer', 'min:1', 'max:99'],
            'payment_method' => ['nullable', 'string', 'max:20'],
        ]);

        $authUser = Auth::user();
        $idAkun = (int) ($authUser->id_akun ?? $authUser->id ?? 0);
        if ($idAkun <= 0) {
            return redirect()->back()->with('error', 'Akun pengguna tidak valid.');
        }

        $mode = strtolower((string) ($validated['mode'] ?? 'paket'));
        $qty = max(1, (int) ($validated['qty'] ?? $validated['quantity'] ?? 1));
        $paymentMethod = trim((string) ($validated['payment_method'] ?? 'QRIS Dinamis'));
        $isKasir = in_array((int) ($authUser->id_akses ?? 0), [1, 2], true);

        $bill = null;
        if (!empty($validated['id_paket'])) {
            $bill = PaketBilling::findOrFail((int) $validated['id_paket']);
        } elseif ($mode === 'eceran' && !empty($validated['id_zona'])) {
            $bill = PaketBilling::where('id_zona', (int) $validated['id_zona'])
                ->where(function ($q) {
                    $q->whereILike('nama_paket', '%reguler%')
                        ->orWhereILike('nama_paket', '%eceran%')
                        ->orWhere('durasi_jam', 1);
                })
                ->orderBy('id_paket')
                ->first();
        }

        if (!$bill) {
            return redirect()->back()->with('error', 'Paket billing tidak ditemukan.');
        }

        $idZona = (int) ($validated['id_zona'] ?? $bill->id_zona);
        $durasiJam = max(1, (int) $bill->durasi_jam);
        $durasiMenit = $durasiJam * 60 * $qty;
        $hargaSatuan = max(0, (int) $bill->harga_paket);
        $totalBayar = $hargaSatuan * $qty;

        DB::transaction(function () use (
            $idAkun,
            $isKasir,
            $idZona,
            $durasiMenit,
            $totalBayar,
            $paymentMethod
        ) {
            $idTransaksi = 'NX-' . strtoupper(Str::random(7)); // 10 chars, fits VARCHAR(10)
            $kodeRef = 'TRX-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4));
            $now = now();

            Transaksi::create([
                'id_transaksi'      => $idTransaksi,
                'id_akun_pelanggan' => $idAkun,
                'id_akun_kasir'     => $isKasir ? $idAkun : null,
                'waktu_transaksi'   => $now,
                'total_bayar'       => $totalBayar,
                'metode_pembayaran' => $paymentMethod,
                'status_pembayaran' => $paymentMethod === 'Tunai Kasir' && $isKasir ? 'Sukses' : 'Pending',
                'kode_referensi'    => $kodeRef,
            ]);

            DetailTransaksi::create([
                'id_transaksi'      => $idTransaksi,
                'id_zona'           => $idZona,
                'durasi_beli_menit' => $durasiMenit,
                'subtotal_harga'    => $totalBayar,
            ]);

            if ($paymentMethod === 'Tunai Kasir' && $isKasir) {
                DB::statement(
                    'INSERT INTO public.saldo_waktu (id_akun, id_zona, sisa_waktu_menit)
                     VALUES (?, ?, ?)
                     ON CONFLICT (id_akun, id_zona)
                     DO UPDATE SET sisa_waktu_menit = public.saldo_waktu.sisa_waktu_menit + EXCLUDED.sisa_waktu_menit',
                    [$idAkun, $idZona, $durasiMenit]
                );
            }
        });

        return redirect()
            ->route('user.profile')
            ->with('success', 'Billing berhasil ditambahkan ke transaksi.');
    }

    public function show(string $id)
    {
        //
    }

    public function edit(string $id)
    {
        //
    }

    public function update(Request $request, string $id)
    {
        //
    }

    public function destroy(string $id)
    {
        //
    }
}
