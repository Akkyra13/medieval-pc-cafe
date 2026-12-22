<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Pc;
use App\Models\Zona;
use App\Models\SesiBermain;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class PcController extends Controller
{
    protected function validated(Request $d, ?string $id = null): array
    {
        $normalizedId = $id !== null ? strtoupper(trim($id)) : null;

        $rules = [
            'id_zona'    => ['required', 'integer', 'exists:zona,id_zona'],
            'ip_address' => [
                'nullable',
                'ipv4',
                'max:15',
                Rule::unique('pc', 'ip_address')->ignore($normalizedId, 'id_pc'),
            ],
            'status_pc'  => ['required', 'string', 'max:20', 'in:O,A,M'],
        ];

        if ($normalizedId === null) {
            $rules['id_pc'] = ['required', 'string', 'max:5', 'unique:pc,id_pc'];
        }

        $data = $d->validate($rules);

        if (isset($data['id_pc'])) {
            $data['id_pc'] = strtoupper(trim($data['id_pc']));
        }

        return $data;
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
        $status = [
            'O' => 'Digunakan',
            'A' => 'Tersedia',
            'M' => 'Maintenance',
        ];

        if ((int) Auth::user()->id_akses === 1) {
            return view('admin.manajemen-pc', compact(['pcs', 'zones', 'sessions', 'status']));
        }

        return view('user.denah-pc', compact(['pcs', 'zones', 'status']));
    }

    public function create() {}

    public function store(Request $request)
    {
        $data = $this->validated($request);

        Pc::create([
            'id_pc'      => $data['id_pc'],
            'id_zona'    => $data['id_zona'],
            'ip_address' => $data['ip_address'] ?? null,
            'status_pc'  => $data['status_pc'],
        ]);

        return redirect()->route('admin.pc')->with('success', 'PC berhasil ditambahkan');
    }

    public function show(string $id) {}

    public function edit(string $id) {}

    public function update(Request $request, string $id)
    {
        $normalizedId = strtoupper(trim($id));
        $d = $this->validated($request, $normalizedId);

        Pc::where('id_pc', $normalizedId)->update([
            'status_pc'  => $d['status_pc'],
            'ip_address' => $d['ip_address'] ?? null,
            'id_zona'    => $d['id_zona'],
        ]);

        return redirect()->route('admin.pc')->with('success', 'Informasi diperbarui');
    }

    public function destroy(string $id)
    {
        $normalizedId = strtoupper(trim($id));
        $pc = Pc::where('id_pc', $normalizedId)->firstOrFail();

        if (in_array(strtoupper(trim((string) $pc->status_pc)), ['O', 'DIGUNAKAN'], true)) {
            return redirect()->route('admin.pc')->with('error', 'PC sedang digunakan');
        }

        if ($pc->sesiBermain()->exists()) {
            return redirect()->route('admin.pc')->with('error', 'PC tidak bisa dihapus karena masih memiliki riwayat sesi bermain');
        }

        $pc->delete();

        return redirect()->route('admin.pc')->with('success', 'PC dihapus');
    }
}
