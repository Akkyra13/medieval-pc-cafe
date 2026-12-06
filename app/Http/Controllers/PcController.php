<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Pc;
use App\Models\Zona;
use App\Models\SesiBermain;
use Illuminate\Support\Facades\Auth;
// use Illuminate\Validation\Rule;
// use Illuminate\Support\Facades\Hash;

class PcController extends Controller
{
    protected const STAT = [
        'O' => 'Occupied',
        'A' => 'Available',
        'M' => 'Maintenance',
    ];
    /**
     * Display a listing of the resource.
     */
    protected function validated(Request $d): array
    {
        $data = [
            'id_zona' => 'required|exists:zona,id_zona',
            'status_pc' => 'nullable|string|max:20',
        ];
        return $d->validate($data);
    }


    public function index()
    {
        $pcs = Pc::with('sesiBermain.akun')
            ->orderBy('id_zona', 'asc')
            ->orderBy('id_pc', 'asc')
            ->get();
        $zones = Zona::all();
        $sessions = SesiBermain::whereNull('waktu_logout')
            ->whereNotNull('waktu_login')->get();
        $status = self::STAT;
        $jumlPc =
            [
            'total' => $pcs->count(),
            'occupied' => $pcs->where('status_pc', 'O')->count(),
            'maintenace' => $pcs->where('status_pc', 'M')->count(),
            'available' => $pcs->where('status_pc', 'A')->count(),
            ];

        if (Auth::check() && Auth::user()->id_akses === 1) {
            $output = view('admin.manajemen-pc', compact(['pcs', 'zones', 'sessions', 'status', 'jumlPc']));
        } else {
            $output = view('user.denah-pc', compact(['pcs', 'zones', 'status']));
        }
        return $output;
    }

    // public function index2()
    // {
    //     $data = Pc::all();
    //     $output = view('user.denah-pc', compact('data'));
    //     return $output;
    // }
    //
    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $this->validated($request);

        Pc::create([
            'id_zona' => $data['id_zona'],
            'status_pc' => $data['status_pc'],
        ]);

        return redirect()->route('admin.pc')->with('success', 'PC berhasil ditambahkan');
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
        $d = $this->validated($request);
        Pc::where('id_pc', $id)->update([
            'status_pc' => $d['status_pc'],
        ]);
        return redirect()->route('admin.pc')->with('success', 'Informasi diperbarui');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $pc = Pc::findOrFail($id);

        if ($pc->status_pc === 'Digunakan') {
            return redirect()->route('admin.pc')->with('error', 'pc sedang digunakan');
        }

        if ($pc->sesiBermain()->exists()) {
            return redirect()->route('admin.pc')->with('error', 'error foreign key, do something abt it');
        }
        $pc->delete();
        return redirect()->route('admin.pc')->with('success', 'PC dihapus');
    }
}
