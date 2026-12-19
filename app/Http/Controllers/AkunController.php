<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Akun;
use App\Models\Zona;
use App\Models\PaketBilling;
use App\Models\SaldoWaktu;
use App\Models\DetailTransaksi;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AkunController extends Controller
{
    protected function validated(Request $r, ?string $id = null): array
    {
        $cons = [
            'name' => 'required|string|min:5',
            'phone' => 'nullable|string|max:20|min:10',
        ];

        if ($id === null) {
            $cons += [
                'password' => 'required|min:8',
                'username' => ['required', 'string', 'max:20', 'min:5', Rule::unique('akun', 'username')->ignore($id, 'id_akun')],
            ];
        }

        return $r->validate($cons);
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $users = Akun::orderBy('id_akun')->get();
        $zones = Zona::all();
        return view('admin.manajemen-akun', compact(['users', 'zones']));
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
        $d = $this->validated($request);

        Akun::create([
            'id_akses' => 3,
            'username' => $d['username'],
            'password' => Hash::make($d['password']),
            'nama' => $d['name'],
            'notelp' => $d['phone'] ?? null,
        ]);

        return redirect()->route('admin.akun')->with('success', 'akun ditambahkan');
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

        // return view('admin.manajemen-edit-akun', compact('data'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $data = $this->validated($request, $id);

        Akun::where('id_akun', $id)->update([
            'nama' => $data['name'],
            'notelp' => $data['phone'],
        ]);

        return redirect()->route('admin.akun')->with('success', 'perubahan disimpan');
    }

    // ni belum jadi. aldsjfio4jfsdjfewiof masih butuh paketan
    public function topup(Request $request, string $id)
    {
        // $data = request->validate([
        //     'id_zona' => 'required|exists:zona,id_zona',
        //     'hours' => 'required|integer|min:1|',
        // ]);
        //
        // $comb = ['id_akun' => $id, 'id_zona' => $paket->id_zona];
        // $duration = 60 * $data['hours'];
        // $price = $paket->harga_paket * $data['hours'];
        //
        // DB::transaction(function () use ($data, $duration, $price, $comb) {
        //     $id = DB::table('transaksi')->insertGetId([
        //         'id_akun_pelanggan' => Auth::id(),
        //         'id_akun_kasir' => null,
        //         'waktu_transaksi' => now(),
        //         'total_bayar' => $price,
        //         'metode_pembayaran' => 'Tunai Kasir',
        //         'status_pembayaran' => 'pending',
        //     ], 'id_transaksi');
        //
        //     DetailTransaksi::create([
        //         'id_transaksi' => $id,
        //         'id_paket' => $data['id_paket'],
        //         'qty' => $data['qty'],
        //         'durasi_beli_menit' => $duration,
        //         'subtotal_harga' => $price,
        //     ]);
        //
        //     SaldoWaktu::firstOrCreate($comb, ['sisa_waktu_menit' => 0]);
        //     SaldoWaktu::where($comb)->increment('sisa_waktu_menit', $duration);
        // });
        //
        // return redirect()->route('admin.akun')->with('success', 'billing di tambahkan');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $admin = Akun::where('id_akses', 1)->count();
        $role = Akun::where('id_akun', $id)->value('id_akses');

        if (Auth::id() === (int)$id) {
            return redirect()->route('admin.akun')->with('error', 'tidak bisa menghapus akun sendiri. tolong hubungi admin');
        }

        if ($admin <= 1 && (int)$role === 1) {
            return redirect()->route('admin.akun')->with('error', 'akun admin terakhir tidak dapat di hapus');
        } else {
            Akun::findOrFail($id)->delete();
            return redirect()->route('admin.akun')->with('success', 'akun dihapus');
        }
    }
}
